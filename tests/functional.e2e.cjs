/**
 * Functional test suite — exercises every interactive element.
 *
 * Requirements:
 *  - Playwright (require('playwright'))
 *  - BASE_CFG:   a preview of a build made WITH Supabase env (URL http://supabase.test),
 *                VITE_WHATSAPP_ENABLED=true and test-fixture testimonials (carousel test)
 *  - BASE_NOCFG: a preview of the production build WITHOUT Supabase env
 *  - PG_URL:     a Postgres with the migration applied and `anon` role present.
 *                Supabase REST calls are intercepted and executed against it AS `anon`,
 *                so constraints, trigger and RLS are exercised for real.
 *
 * Run: BASE_CFG=http://localhost:4174 BASE_NOCFG=http://localhost:4173 PG_URL=postgres://... node tests/functional.e2e.cjs
 */
const { chromium, devices } = require('playwright')
const { Client } = require(process.env.PG_MODULE || 'pg')

const CFG = process.env.BASE_CFG || 'http://localhost:4174'
const NOCFG = process.env.BASE_NOCFG || 'http://localhost:4173'
const results = []
let failures = 0

async function test(name, fn) {
  try {
    await fn()
    results.push(['PASS', name])
  } catch (e) {
    failures++
    results.push(['FAIL', name, e.message.split('\n')[0]])
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}

const inView = (page, id) =>
  page.evaluate((id) => {
    const el = document.getElementById(id)
    if (!el) return false
    const r = el.getBoundingClientRect()
    return r.top < window.innerHeight * 0.5 && r.bottom > 0
  }, id)

async function waitInView(page, id, timeout = 4000) {
  const t0 = Date.now()
  while (Date.now() - t0 < timeout) {
    if (await inView(page, id)) return true
    await page.waitForTimeout(100)
  }
  return false
}

/** Next Mon–Sat date (IST-agnostic enough for tests: tomorrow+, skip Sunday) */
function nextOpenDate(offset = 2) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  if (d.getDay() === 0) d.setDate(d.getDate() + 1)
  return d.toISOString().slice(0, 10)
}
function nextSunday() {
  const d = new Date()
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7))
  return d.toISOString().slice(0, 10)
}

;(async () => {
  const db = new Client({ connectionString: process.env.PG_URL })
  await db.connect()
  await db.query('delete from public.appointment_leads')

  // Intercept Supabase REST → run the insert as anon in real Postgres
  let restCalls = 0
  let mode = 'db' // 'db' | 'abort' | 'slow-db'
  async function supabaseRoute(route) {
    restCalls++
    const req = route.request()
    if (mode === 'abort') return route.abort('internetdisconnected')
    if (mode === 'slow-db') await new Promise((r) => setTimeout(r, 1200))
    const body = JSON.parse(req.postData())
    const cols = Object.keys(body)
    const c = db
    try {
      await c.query('begin')
      await c.query('set local role anon')
      await c.query(
        `insert into public.appointment_leads (${cols.join(',')}) values (${cols.map((_, i) => '$' + (i + 1)).join(',')})`,
        cols.map((k) => body[k]),
      )
      await c.query('commit')
      return route.fulfill({ status: 201, body: '' })
    } catch (e) {
      await c.query('rollback')
      return route.fulfill({
        status: e.code === '42501' ? 401 : 400,
        contentType: 'application/json',
        body: JSON.stringify({ code: e.code, message: e.message, details: e.detail || null, hint: null }),
      })
    }
  }

  const browser = await chromium.launch()
  const consoleErrors = []
  const newPage = async (opts = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts })
    const page = await ctx.newPage()
    page.on('pageerror', (e) => consoleErrors.push(`[pageerror] ${e.message}`))
    page.on('console', (m) => m.type() === 'error' && !/maps\.google|ERR_|net::/.test(m.text()) && !/supabase\.test|google\.com/.test(m.location().url || '') && consoleErrors.push(m.text()))
    await page.route('http://supabase.test/**', supabaseRoute)
    return page
  }

  // ---------- Navigation (desktop) ----------
  const page = await newPage()
  await page.goto(CFG + '/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)

  for (const [label, id] of [
    ['About', 'about'],
    ['Our Doctors', 'doctors'],
    ['Treatments', 'treatments'],
    ['Reviews', 'reviews'],
    ['Contact', 'contact'],
    ['Home', 'home'],
  ]) {
    await test(`Nav "${label}" scrolls to #${id}`, async () => {
      await page.locator('nav[aria-label="Main"]').getByRole('link', { name: label, exact: true }).click()
      assert(await waitInView(page, id), `#${id} not in view`)
    })
  }

  await test('Logo navigates to top of homepage', async () => {
    await page.evaluate(() => window.scrollTo(0, 3000))
    await page.getByRole('link', { name: /Dr Subba's Dental Clinic — home/ }).first().click()
    await page.waitForTimeout(1200)
    assert((await page.evaluate(() => window.scrollY)) < 50, 'not at top')
  })

  await test('Navbar "Book Appointment" opens booking section', async () => {
    await page.locator('header').getByRole('button', { name: /Book Appointment/ }).click()
    assert(await waitInView(page, 'appointment'), 'appointment not in view')
  })

  await test('Hero "Book Your Appointment" opens booking section', async () => {
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.getByRole('button', { name: /Book Your Appointment/ }).click()
    assert(await waitInView(page, 'appointment'), 'appointment not in view')
  })

  await test('Hero "Explore Our Treatments" scrolls to treatments', async () => {
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.getByRole('link', { name: /Explore Our Treatments/ }).click()
    assert(await waitInView(page, 'treatments'), 'treatments not in view')
  })

  await test('Treatment "Book Consultation" opens form with treatment preselected', async () => {
    await page.getByRole('button', { name: 'Book a consultation for Dental Implants' }).click()
    assert(await waitInView(page, 'appointment'), 'appointment not in view')
    const v = await page.locator('select[name="treatment"]').inputValue()
    assert(v === 'Dental Implants', `treatment was "${v}"`)
  })

  await test('Doctor "View Profile" opens real profile dialog; Escape closes', async () => {
    await page.locator('#doctors').scrollIntoViewIfNeeded()
    await page.locator('#doctors').getByRole('button', { name: /View Profile/ }).first().click()
    const dlg = page.getByRole('dialog')
    await dlg.waitFor({ timeout: 3000 })
    const txt = await dlg.innerText()
    assert(/Dr\. Neelam Subba/.test(txt) && /BDS/.test(txt), 'profile content missing')
    await page.keyboard.press('Escape')
    await dlg.waitFor({ state: 'detached', timeout: 3000 })
  })

  await test('Doctor dialog close button works', async () => {
    await page.locator('#doctors').getByRole('button', { name: /View Profile/ }).nth(1).click()
    await page.getByRole('dialog').waitFor()
    assert(/Prithvi/.test(await page.getByRole('dialog').innerText()), 'wrong profile')
    await page.getByRole('button', { name: 'Close dialog' }).click()
    await page.getByRole('dialog').waitFor({ state: 'detached', timeout: 3000 })
  })

  await test('Unconfirmed doctor (Dr. Sachin Deep Singh) is not published', async () => {
    assert(!(await page.content()).includes('Sachin'), 'unconfirmed doctor rendered')
  })

  await test('Carousel next/previous/dots change slide', async () => {
    const region = page.getByRole('region', { name: 'Patient reviews from Google' })
    await region.scrollIntoViewIfNeeded()
    await region.hover()
    const text = () => region.locator('blockquote').innerText()
    await page.getByRole('tab', { name: 'Show review 1' }).click()
    await page.waitForTimeout(700)
    assert((await text()).includes('ONE'), 'start slide wrong')
    await page.getByRole('button', { name: 'Next review' }).click()
    await page.waitForTimeout(700)
    assert((await text()).includes('TWO'), 'next failed')
    await page.getByRole('button', { name: 'Previous review' }).click()
    await page.waitForTimeout(700)
    assert((await text()).includes('ONE'), 'prev failed')
    await page.getByRole('button', { name: 'Previous review' }).click()
    await page.waitForTimeout(700)
    assert((await text()).includes('THREE'), 'wrap-around failed')
    await page.getByRole('tab', { name: 'Show review 2' }).click()
    await page.waitForTimeout(700)
    assert((await text()).includes('TWO'), 'dot failed')
  })

  await test('Carousel pauses on hover (no auto-advance for 7.5s)', async () => {
    const region = page.getByRole('region', { name: 'Patient reviews from Google' })
    await region.hover()
    const before = await region.locator('blockquote').innerText()
    await page.waitForTimeout(7500)
    assert((await region.locator('blockquote').innerText()) === before, 'advanced while hovered')
  })

  await test('Carousel auto-rotates when not hovered', async () => {
    const region = page.getByRole('region', { name: 'Patient reviews from Google' })
    await page.mouse.move(5, 5)
    await page.locator('body').click({ position: { x: 5, y: 450 } }) // blur
    const before = await region.locator('blockquote').innerText()
    await page.waitForTimeout(7500)
    assert((await region.locator('blockquote').innerText()) !== before, 'did not auto-advance')
  })

  await test('FAQ items expand/collapse (mouse + keyboard)', async () => {
    const btn = page.getByRole('button', { name: 'Where is the clinic located?' })
    await btn.scrollIntoViewIfNeeded()
    assert((await btn.getAttribute('aria-expanded')) === 'false', 'should start collapsed')
    await btn.click()
    assert((await btn.getAttribute('aria-expanded')) === 'true', 'did not expand')
    await page.waitForTimeout(500)
    assert(await page.getByText('Landmark: Near HDFC Bank, A3 Block').first().isVisible(), 'answer not visible')
    await btn.focus()
    await page.keyboard.press('Enter')
    assert((await btn.getAttribute('aria-expanded')) === 'false', 'keyboard collapse failed')
    await page.keyboard.press('Space')
    assert((await btn.getAttribute('aria-expanded')) === 'true', 'keyboard expand failed')
  })

  await test('Phone links use tel:+919871753343', async () => {
    const hrefs = await page.$$eval('a[href^="tel:"]', (as) => [...new Set(as.map((a) => a.getAttribute('href')))])
    assert(hrefs.length === 1 && hrefs[0] === 'tel:+919871753343', JSON.stringify(hrefs))
  })

  await test('Get Directions opens Google Maps directions to clinic coordinates (new tab)', async () => {
    const a = page.getByRole('link', { name: /Get Directions/ }).first()
    const href = await a.getAttribute('href')
    assert(href === 'https://www.google.com/maps/dir/?api=1&destination=28.6221157,77.0831671', href)
    assert((await a.getAttribute('target')) === '_blank', 'not new tab')
    const reqP = page.context().waitForEvent('request', (r) => r.url().startsWith('https://www.google.com/maps/dir/'))
    const [popup] = await Promise.all([page.context().waitForEvent('page'), a.click()])
    const req = await reqP
    assert(req.url().includes('destination=28.6221157,77.0831671'), req.url())
    await popup.close()
  })

  await test('WhatsApp button opens wa.me with prefilled message (when enabled)', async () => {
    const a = page.getByRole('link', { name: 'Enquire on WhatsApp' })
    const href = await a.getAttribute('href')
    assert(href.startsWith('https://wa.me/919871753343?text='), href)
    assert(decodeURIComponent(href.split('text=')[1]) === "Hello Dr Subba's Dental Clinic, I would like to enquire about an appointment.", 'message mismatch')
  })

  await test('Back to Top scrolls to top', async () => {
    await page.evaluate(() => window.scrollTo(0, 4000))
    await page.waitForTimeout(400)
    await page.getByRole('button', { name: 'Back to top' }).click()
    await page.waitForTimeout(1500)
    assert((await page.evaluate(() => window.scrollY)) < 50, 'not at top')
  })

  await test('No href="#", empty hrefs, or javascript: links anywhere', async () => {
    const bad = await page.$$eval('a', (as) => as.filter((a) => { const h = a.getAttribute('href'); return !h || h === '#' || h.startsWith('javascript') }).map((a) => a.outerHTML.slice(0, 80)))
    assert(bad.length === 0, JSON.stringify(bad))
  })

  await test('Every button has an accessible name', async () => {
    const unnamed = await page.$$eval('button', (bs) => bs.filter((b) => !(b.getAttribute('aria-label') || b.textContent.trim())).map((b) => b.outerHTML.slice(0, 80)))
    assert(unnamed.length === 0, JSON.stringify(unnamed))
  })

  // ---------- Pages ----------
  await test('"Learn More" opens the treatment detail page', async () => {
    // a fresh document load (a bare hash change on the same page never fires networkidle)
    await page.goto(CFG + '/?from=test#treatments', { waitUntil: 'domcontentloaded' })
    const learn = page.getByRole('link', { name: 'Learn more about Root Canal Treatment' })
    await learn.waitFor()
    await learn.click()
    await page.waitForURL('**/treatments/root-canal-treatment')
    await page.locator('h1', { hasText: 'Root Canal Treatment' }).waitFor()
    const h1 = await page.locator('h1').innerText()
    assert(/Root Canal Treatment/.test(h1), h1)
    assert((await page.title()).includes('Root Canal Treatment in Janakpuri'), await page.title())
    const canon = await page.$eval('link[rel=canonical]', (l) => l.href)
    assert(canon.endsWith('/treatments/root-canal-treatment'), canon)
  })

  await test('Treatment page "Book Consultation" → home form with treatment prefilled', async () => {
    await page.getByRole('button', { name: /Book Consultation/ }).first().click()
    await page.waitForURL((u) => u.pathname === '/' && u.hash === '#appointment')
    assert(await waitInView(page, 'appointment'), 'not scrolled to form')
    const v = await page.locator('select[name="treatment"]').inputValue()
    assert(v === 'Root Canal Treatment', v)
  })

  await test('Nav item from a sub-page returns home to that section', async () => {
    await page.goto(CFG + '/privacy-policy', { waitUntil: 'networkidle' })
    await page.locator('h1', { hasText: 'Privacy Policy' }).waitFor()
    await page.locator('nav[aria-label="Main"]').getByRole('link', { name: 'Reviews', exact: true }).click()
    await page.waitForURL((u) => u.pathname === '/' && u.hash === '#reviews')
    assert(await waitInView(page, 'reviews'), 'reviews not in view')
  })

  await test('"Get to Know Us" opens About page', async () => {
    await page.goto(CFG + '/', { waitUntil: 'networkidle' })
    await page.getByRole('link', { name: /Get to Know Us/ }).click()
    await page.waitForURL('**/about')
    await page.locator('h1', { hasText: 'More Than Dental Care' }).waitFor()
    assert((await page.title()).startsWith('About Us'), await page.title())
  })

  await test('Footer Privacy Policy link opens policy page', async () => {
    await page.goto(CFG + '/', { waitUntil: 'networkidle' })
    await page.locator('footer').getByRole('link', { name: 'Privacy Policy' }).click()
    await page.waitForURL('**/privacy-policy')
    await page.locator('h1', { hasText: 'Privacy Policy' }).waitFor()
    assert(/Privacy Policy/.test(await page.locator('h1').innerText()), 'wrong page')
  })

  await test('All footer treatment links resolve to real treatment pages', async () => {
    await page.goto(CFG + '/', { waitUntil: 'networkidle' })
    const hrefs = await page.locator('footer nav[aria-label="Treatments"] a').evaluateAll((as) => as.map((a) => a.getAttribute('href')))
    for (const h of hrefs) {
      await page.goto(CFG + h, { waitUntil: 'networkidle' })
      assert(!(await page.locator('h1').innerText()).includes('missing a tooth'), `${h} is 404`)
    }
  })

  await test('Unknown URL shows 404 with noindex', async () => {
    await page.goto(CFG + '/nope', { waitUntil: 'networkidle' })
    assert((await page.locator('h1').innerText()).includes('missing a tooth'), '404 not shown')
    assert((await page.$eval('meta[name=robots]', (m) => m.content)).includes('noindex'), 'not noindex')
  })

  await test('Contact page has map, form and FAQ', async () => {
    await page.goto(CFG + '/contact', { waitUntil: 'networkidle' })
    assert(await page.locator('#appointment form').count() === 1, 'no form')
    assert(await page.locator('#contact').count() === 1, 'no location')
    assert(await page.locator('#faq').count() === 1, 'no faq')
  })

  // ---------- Appointment form ----------
  const form = await newPage()
  await form.goto(CFG + '/#appointment', { waitUntil: 'networkidle' })
  const f = (n) => form.locator(`[name="${n}"]`)
  const submit = () => form.getByRole('button', { name: /Request an Appointment/ }).click()

  await test('Form: empty submit shows required errors and focuses first invalid field', async () => {
    await submit()
    for (const n of ['full_name', 'phone', 'treatment', 'preferred_date', 'preferred_time']) {
      assert((await f(n).getAttribute('aria-invalid')) === 'true', `${n} not invalid`)
    }
    assert((await form.evaluate(() => document.activeElement.name)) === 'full_name', 'focus not on first invalid')
    assert(restCalls === 0, 'request sent despite invalid form')
  })

  await test('Form: rejects invalid Indian mobile numbers, accepts valid formats', async () => {
    for (const bad of ['12345', '5876543210', '98765432101', 'abcdefghij']) {
      await f('phone').fill(bad)
      await f('phone').blur()
      assert((await f('phone').getAttribute('aria-invalid')) === 'true', `${bad} accepted`)
    }
    for (const good of ['9876543210', '+91 98765 43210', '098765-43210', '919876543210']) {
      await f('phone').fill(good)
      await f('phone').blur()
      assert((await f('phone').getAttribute('aria-invalid')) === 'false', `${good} rejected`)
    }
  })

  await test('Form: rejects Sunday and invalid email', async () => {
    await f('preferred_date').fill(nextSunday())
    await f('preferred_date').blur()
    assert(/closed on Sundays/.test(await form.locator('#appointment').innerText()), 'Sunday not rejected')
    await f('email').fill('not-an-email')
    await f('email').blur()
    assert((await f('email').getAttribute('aria-invalid')) === 'true', 'bad email accepted')
    await f('email').fill('')
  })

  async function fillValid(phone = '9811122233') {
    await f('full_name').fill('Test Patient')
    await f('phone').fill(phone)
    await f('email').fill('patient@example.com')
    await f('treatment').selectOption('Dental Fillings')
    await f('preferred_date').fill(nextOpenDate())
    await f('preferred_time').selectOption('11:00 AM')
    await f('message').fill('Sensitivity on the left side.')
    await form.waitForTimeout(2700) // human-speed fill (anti-bot timing)
  }

  await test('Form: network failure shows error and preserves entered data', async () => {
    mode = 'abort'
    await fillValid()
    await submit()
    await form.getByRole('alert').waitFor({ timeout: 4000 })
    assert(/couldn’t reach our booking system/.test(await form.getByRole('alert').innerText()), await form.getByRole('alert').innerText())
    assert((await f('full_name').inputValue()) === 'Test Patient', 'data lost')
    assert((await f('treatment').inputValue()) === 'Dental Fillings', 'data lost')
    const n = (await db.query('select count(*)::int n from appointment_leads')).rows[0].n
    assert(n === 0, 'row inserted on failure')
  })

  await test('Form: loading state + duplicate-submit prevention, then success only after DB confirms', async () => {
    mode = 'slow-db'
    restCalls = 0
    const btn = form.getByRole('button', { name: /Request an Appointment/ })
    await btn.click()
    await form.getByRole('button', { name: /Sending/ }).waitFor({ timeout: 1000 })
    assert(await form.getByRole('button', { name: /Sending/ }).isDisabled(), 'button not disabled while loading')
    assert(!(await form.getByText('Request received').count()), 'success shown before DB confirmation')
    await form.getByRole('button', { name: /Sending/ }).click({ force: true }).catch(() => {})
    await form.locator('form').evaluate((el) => el.requestSubmit())
    await form.getByText('Request received — thank you!').waitFor({ timeout: 5000 })
    assert(restCalls === 1, `expected 1 request, got ${restCalls}`)
    const rows = (await db.query('select full_name, phone, email, treatment, preferred_time, status from appointment_leads')).rows
    assert(rows.length === 1, `rows=${rows.length}`)
    const r = rows[0]
    assert(r.phone === '+919811122233' && r.status === 'new' && r.treatment === 'Dental Fillings' && r.email === 'patient@example.com', JSON.stringify(r))
  })

  await test('Form: resets after confirmed success ("Make another request")', async () => {
    await form.getByRole('button', { name: /Make another request/ }).click()
    assert((await f('full_name').inputValue()) === '', 'not reset')
    assert((await f('treatment').inputValue()) === '', 'not reset')
  })

  await test('Form: server-side rate limit (3/phone/24h) surfaces a helpful error', async () => {
    mode = 'db'
    for (let i = 0; i < 2; i++) {
      await fillValid('9811122233')
      await submit()
      await form.getByText('Request received').waitFor({ timeout: 4000 })
      await form.getByRole('button', { name: /Make another request/ }).click()
    }
    await fillValid('9811122233')
    await submit()
    await form.getByRole('alert').waitFor({ timeout: 4000 })
    assert(/already received several requests/.test(await form.getByRole('alert').innerText()), await form.getByRole('alert').innerText())
    assert((await f('full_name').inputValue()) === 'Test Patient', 'data lost on error')
  })

  await test('Form: server rejects past dates even if client is bypassed', async () => {
    let err = null
    try {
      await db.query('begin')
      await db.query('set local role anon')
      await db.query(`insert into public.appointment_leads(full_name,phone,treatment,preferred_date,preferred_time) values ('X Y','+919800000001','Dental Fillings', current_date - 1, '10:00 AM')`)
    } catch (e) {
      err = e
    } finally {
      await db.query('rollback')
    }
    assert(err && /invalid_date/.test(err.message), 'past date accepted by DB')
  })

  await test('Form: anon role cannot read leads (RLS / grants)', async () => {
    let err = null
    try {
      await db.query('begin')
      await db.query('set local role anon')
      await db.query('select * from public.appointment_leads')
    } catch (e) {
      err = e
    } finally {
      await db.query('rollback')
    }
    assert(err && err.code === '42501', 'anon could read leads!')
  })

  await test('Analytics payloads contain no personal data', async () => {
    const src = require('fs').readFileSync(require('path').join(__dirname, '../src/lib/analytics.ts'), 'utf8')
    assert(/only `source`/.test(src) && /\^\[a-z0-9_-\]\{1,40\}\$/.test(src), 'whitelist missing')
  })

  // ---------- Not-configured build ----------
  const nc = await newPage()
  await test('Without Supabase env: "integration required" shown; never fakes success', async () => {
    restCalls = 0
    await nc.goto(NOCFG + '/#appointment', { waitUntil: 'networkidle' })
    assert(/Integration required/.test(await nc.locator('#appointment').innerText()), 'banner missing')
    const g = (n) => nc.locator(`[name="${n}"]`)
    await g('full_name').fill('Test Patient')
    await g('phone').fill('9811122299')
    await g('treatment').selectOption('Dental Implants')
    await g('preferred_date').fill(nextOpenDate())
    await g('preferred_time').selectOption('5:00 PM')
    await nc.getByRole('button', { name: /Request an Appointment/ }).click()
    await nc.getByRole('alert').waitFor({ timeout: 3000 })
    assert(/isn’t connected yet/.test(await nc.getByRole('alert').innerText()), 'wrong error')
    assert(!(await nc.getByText('Request received').count()), 'fake success shown')
    assert(restCalls === 0, 'request was sent')
  })

  await test('Without WhatsApp confirmation, no WhatsApp button is rendered', async () => {
    assert((await nc.getByRole('link', { name: 'Enquire on WhatsApp' }).count()) === 0, 'whatsapp shown')
  })

  await test('Without verified reviews, no carousel/fake reviews; Google link shown', async () => {
    await nc.locator('#reviews').scrollIntoViewIfNeeded()
    assert((await nc.getByRole('region', { name: 'Patient reviews from Google' }).count()) === 0, 'carousel rendered')
    assert((await nc.getByRole('link', { name: /Read Reviews on Google/ }).count()) === 1, 'no google link')
  })

  // ---------- Mobile ----------
  const m = await newPage({ ...devices['iPhone 13'] })
  await m.goto(CFG + '/', { waitUntil: 'networkidle' })

  await test('Mobile: hamburger opens drawer; Escape closes', async () => {
    await m.getByRole('button', { name: 'Open menu' }).click()
    await m.getByRole('dialog', { name: 'Site menu' }).waitFor()
    await m.keyboard.press('Escape')
    await m.getByRole('dialog', { name: 'Site menu' }).waitFor({ state: 'detached' })
  })

  await test('Mobile: drawer link navigates and closes drawer', async () => {
    await m.getByRole('button', { name: 'Open menu' }).click()
    await m.getByRole('dialog', { name: 'Site menu' }).getByRole('link', { name: 'Treatments' }).click()
    await m.getByRole('dialog', { name: 'Site menu' }).waitFor({ state: 'detached' })
    assert(await waitInView(m, 'treatments'), 'treatments not in view')
  })

  await test('Mobile: drawer "Book Appointment" closes drawer and opens form', async () => {
    await m.getByRole('button', { name: 'Open menu' }).click()
    await m.getByRole('dialog', { name: 'Site menu' }).getByRole('button', { name: /Book Appointment/ }).click()
    await m.getByRole('dialog', { name: 'Site menu' }).waitFor({ state: 'detached' })
    assert(await waitInView(m, 'appointment'), 'form not in view')
  })

  await test('Mobile: sticky bar Call + Book work', async () => {
    await m.evaluate(() => window.scrollTo(0, 0))
    const call = m.locator('a[href="tel:+919871753343"]', { hasText: /^\s*Call\s*$/ })
    assert((await call.count()) === 1, 'no call button in sticky bar')
    await m.locator('.fixed.bottom-0').getByRole('button', { name: 'Book', exact: true }).click()
    assert(await waitInView(m, 'appointment'), 'form not in view')
  })

  await test('Mobile: carousel swipe changes slide', async () => {
    const region = m.getByRole('region', { name: 'Patient reviews from Google' })
    await region.scrollIntoViewIfNeeded()
    const fig = region.locator('figure')
    const before = await region.locator('blockquote').innerText()
    const box = await fig.boundingBox()
    await m.mouse.move(box.x + box.width * 0.8, box.y + 40)
    await m.mouse.down()
    await m.mouse.move(box.x + box.width * 0.1, box.y + 40, { steps: 8 })
    await m.mouse.up()
    await m.waitForTimeout(800)
    assert((await region.locator('blockquote').innerText()) !== before, 'swipe did not change slide')
  })

  // ---------- Responsiveness ----------
  for (const w of [1440, 1280, 1024, 768, 390, 360]) {
    await test(`No horizontal overflow at ${w}px (home + treatment + about + contact)`, async () => {
      const p = await newPage({ viewport: { width: w, height: 900 } })
      for (const path of ['/', '/treatments/dental-implants', '/about', '/contact', '/privacy-policy']) {
        await p.goto(CFG + path, { waitUntil: 'networkidle' })
        const ov = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        assert(ov <= 0, `${path} overflows by ${ov}px`)
      }
      await p.context().close()
    })
  }

  // ---------- SEO ----------
  await test('SEO: unique titles/descriptions, single h1, JSON-LD Dentist present', async () => {
    const p = await newPage()
    const seen = new Set()
    for (const path of ['/', '/about', '/contact', '/privacy-policy', '/treatments/dental-implants', '/treatments/root-canal-treatment']) {
      await p.goto(CFG + path, { waitUntil: 'networkidle' })
      const t = await p.title()
      const d = await p.$eval('meta[name=description]', (m) => m.content)
      assert(!seen.has(t) && !seen.has(d), `duplicate meta on ${path}`)
      seen.add(t)
      seen.add(d)
      assert((await p.locator('h1').count()) === 1, `${path} has ${await p.locator('h1').count()} h1`)
      const imgsNoAlt = await p.$$eval('img:not([alt])', (i) => i.length)
      assert(imgsNoAlt === 0, `${path} img without alt`)
    }
    await p.goto(CFG + '/', { waitUntil: 'networkidle' })
    const lds = await p.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => JSON.parse(x.textContent)['@type']))
    assert(lds.includes('Dentist') && lds.includes('FAQPage'), JSON.stringify(lds))
  })

  await test('No console errors across the run', async () => {
    assert(consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '))
  })

  await browser.close()
  await db.end()
  for (const r of results) console.log(r[0] === 'PASS' ? '✔' : '✘', r[1], r[2] ? `— ${r[2]}` : '')
  console.log(`\n${results.length - failures}/${results.length} passed`)
  process.exit(failures ? 1 : 0)
})()
