/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
  readonly VITE_SITE_URL?: string
  readonly VITE_WHATSAPP_ENABLED?: string
  readonly VITE_GA4_ID?: string
  readonly VITE_META_PIXEL_ID?: string
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}
declare module 'virtual:clinic-images' {
  export const availableClinicImages: string[]
}
