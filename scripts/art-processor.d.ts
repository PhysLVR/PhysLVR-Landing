export function resolveSiteLogoSvg(
  rootDir: string,
  inkColor?: string,
  opacity?: number
): { viewBox: string; inner: string; opacity: number };

export function processGalleryImage(
  inputBuffer: Buffer,
  options?: {
    rootDir: string;
    kind?: "sketch" | "photo";
    maxDimension?: number;
  }
): Promise<{
  buffer: Buffer;
  ext: ".webp";
  width: number;
  height: number;
  originalBytes: number;
  finalBytes: number;
  qualityUsed: number;
  hasRealAlpha: boolean;
}>;
