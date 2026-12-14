import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const JSX_ATTR_MAP = {
  strokeOpacity: "stroke-opacity",
  strokeWidth: "stroke-width",
  strokeLinecap: "stroke-linecap",
  strokeLinejoin: "stroke-linejoin",
  strokeMiterlimit: "stroke-miterlimit",
  strokeDasharray: "stroke-dasharray",
  strokeDashoffset: "stroke-dashoffset",
  fillOpacity: "fill-opacity",
  fillRule: "fill-rule",
  clipRule: "clip-rule",
  clipPath: "clip-path",
  stopColor: "stop-color",
  stopOpacity: "stop-opacity",
};

/**
 * Extracts the site logo SVG dynamically from src/components/brand-mark.tsx
 * (or falls back to public/logo.svg / public/favicon.svg) so any future logo
 * edit automatically stays in sync with gallery watermarks.
 */
export function resolveSiteLogoSvg(rootDir, inkColor = "#ffffff", opacity = 0.46) {
  const brandMarkPath = path.join(rootDir, "src/components/brand-mark.tsx");
  const publicLogoPath = path.join(rootDir, "public/logo.svg");
  const faviconPath = path.join(rootDir, "public/favicon.svg");

  let rawSvg = "";

  if (fs.existsSync(brandMarkPath)) {
    const tsx = fs.readFileSync(brandMarkPath, "utf8");
    const match = tsx.match(/<svg[\s\S]*?<\/svg>/i);
    if (match) {
      rawSvg = match[0]
        // Remove JSX comments {/* ... */}
        .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
        // Remove JSX dynamic props like width={size}, height={size}, className="..."
        .replace(/\s+(?:width|height|className|aria-hidden|role|style)=\{[^}]*\}/g, "")
        .replace(/\s+(?:className|aria-hidden|role)="[^"]*"/g, "");

      for (const [jsxAttr, svgAttr] of Object.entries(JSX_ATTR_MAP)) {
        rawSvg = rawSvg.replace(new RegExp(`\\b${jsxAttr}=`, "g"), `${svgAttr}=`);
      }
    }
  }

  if (!rawSvg && fs.existsSync(publicLogoPath)) {
    rawSvg = fs.readFileSync(publicLogoPath, "utf8");
  }

  if (!rawSvg && fs.existsSync(faviconPath)) {
    rawSvg = fs.readFileSync(faviconPath, "utf8");
  }

  if (!rawSvg) {
    // Ultimate fallback if all logo files are missing
    rawSvg = `<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="28" height="28" rx="5" stroke="currentColor" stroke-width="2"/></svg>`;
  }

  // Extract viewBox (default 0 0 32 32) and inner SVG body
  const viewBoxMatch = rawSvg.match(/viewBox\s*=\s*["']([^"']+)["']/i);
  const viewBox = viewBoxMatch ? viewBoxMatch[1] : "0 0 32 32";
  const innerMatch = rawSvg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  let inner = innerMatch ? innerMatch[1] : rawSvg;

  // Replace currentColor with adaptive ink color
  inner = inner.replace(/currentColor/gi, inkColor);

  return { viewBox, inner, opacity };
}

function buildWatermarkSvg({ viewBox, inner, opacity }, sizePx) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${sizePx}" height="${sizePx}" viewBox="${viewBox}" fill="none">
  <g opacity="${opacity}">
    ${inner}
  </g>
</svg>`;
}

/**
 * Applies adaptive compression (resize + alpha check + quality budget loop to WebP)
 * and bakes the semi-transparent site logo into the bottom-left corner.
 */
export async function processGalleryImage(inputBuffer, { rootDir, kind = "photo", maxDimension = 1800 } = {}) {
  const originalBytes = inputBuffer.length;

  // 1. Auto-orient & inspect metadata
  const oriented = sharp(inputBuffer).rotate();
  const meta = await oriented.metadata();
  const srcW = meta.width || 1200;
  const srcH = meta.height || 1200;

  // Check if image actually uses transparency (many PNGs have an all-255 alpha channel)
  let hasRealAlpha = false;
  if (meta.hasAlpha) {
    const stats = await sharp(inputBuffer).rotate().stats();
    const alphaChannel = stats.channels[3];
    if (alphaChannel && alphaChannel.min < 250) {
      hasRealAlpha = true;
    }
  }

  // 2. Adaptive resize (never upscale)
  const needsResize = srcW > maxDimension || srcH > maxDimension;
  const resizedPipeline = needsResize
    ? sharp(inputBuffer).rotate().resize({
        width: maxDimension,
        height: maxDimension,
        fit: "inside",
        withoutEnlargement: true,
      })
    : sharp(inputBuffer).rotate();

  const { data: rawResizedBuffer, info } = await resizedPipeline.toBuffer({ resolveWithObject: true });
  const width = info.width;
  const height = info.height;

  // 3. Compute bottom-left watermark geometry & adaptive contrast
  const minDim = Math.min(width, height);
  const logoSize = Math.max(26, Math.min(76, Math.round(minDim * 0.062)));
  const margin = Math.max(12, Math.round(logoSize * 0.42));
  const left = margin;
  const top = Math.max(0, height - logoSize - margin);

  // Sample luminance of the bottom-left corner to pick light or dark logo ink
  let inkColor = "#ffffff";
  let opacity = 0.48;
  try {
    const cornerStats = await sharp(rawResizedBuffer)
      .extract({
        left: Math.min(left, Math.max(0, width - 1)),
        top: Math.min(top, Math.max(0, height - 1)),
        width: Math.min(logoSize, width - left),
        height: Math.min(logoSize, height - top),
      })
      .stats();
    const [r, g, b] = cornerStats.channels;
    const luminance = 0.299 * r.mean + 0.587 * g.mean + 0.114 * b.mean;
    if (luminance > 145) {
      inkColor = "#111318";
      opacity = 0.42;
    }
  } catch {
    // Fallback to light ink if corner extraction fails on tiny images
  }

  const logoParts = resolveSiteLogoSvg(rootDir, inkColor, opacity);
  const watermarkSvg = buildWatermarkSvg(logoParts, logoSize);
  const watermarkPng = await sharp(Buffer.from(watermarkSvg)).png().toBuffer();

  const compositedBuffer = await sharp(rawResizedBuffer)
    .composite([{ input: watermarkPng, left, top }])
    .toBuffer();

  // 4. Adaptive WebP quality loop based on pixel area & artwork kind
  const pixelArea = width * height;
  const targetBytes = Math.min(340 * 1024, Math.max(85 * 1024, Math.round(pixelArea * 0.16)));
  const qualitySteps = kind === "sketch" ? [86, 80, 74, 68] : [86, 78, 70, 62];

  let bestBuffer = compositedBuffer;
  let qualityUsed = qualitySteps[0];

  for (const q of qualitySteps) {
    const candidate = await sharp(compositedBuffer)
      .webp({
        quality: q,
        effort: 5,
        smartSubsample: true,
        alphaQuality: hasRealAlpha ? 90 : 80,
      })
      .toBuffer();

    bestBuffer = candidate;
    qualityUsed = q;
    if (candidate.length <= targetBytes) {
      break;
    }
  }

  return {
    buffer: bestBuffer,
    ext: ".webp",
    width,
    height,
    originalBytes,
    finalBytes: bestBuffer.length,
    qualityUsed,
    hasRealAlpha,
  };
}
