/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_DEFAULT_PARKING_LOT_ID?: string;
  readonly VITE_USE_HTTP_GATEWAY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
