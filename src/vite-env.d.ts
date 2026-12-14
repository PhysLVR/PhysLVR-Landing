/// <reference types="vite/client" />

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
