/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOATCOUNTER_ENDPOINT?: string;
  readonly VITE_GOATCOUNTER_SCRIPT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "katex" {
  export function renderToString(
    tex: string,
    options?: {
      displayMode?: boolean;
      throwOnError?: boolean;
      strict?: boolean | "ignore" | "warn" | "error";
    }
  ): string;
}
