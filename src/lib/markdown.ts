import { marked } from "marked";
import katex from "katex";
import { withBase } from "@/lib/assets";

marked.setOptions({
  gfm: true,
  breaks: true,
});

export function renderMarkdownWithMath(md: string): string {
  if (!md) return "";

  const codeBlocks: string[] = [];
  let text = md.replace(/```[\s\S]*?```|`[^`\n]+`/g, (match) => {
    const idx = codeBlocks.length;
    codeBlocks.push(match);
    return `@@CODE_TOKEN_${idx}@@`;
  });

  const mathBlocks: string[] = [];

  // Display math: $$ ... $$
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr: string) => {
    const idx = mathBlocks.length;
    try {
      const rendered = katex.renderToString(expr.trim(), {
        displayMode: true,
        throwOnError: false,
        strict: false,
      });
      mathBlocks.push(`<div class="math-display" dir="ltr">${rendered}</div>`);
    } catch {
      mathBlocks.push(`<pre class="math-fallback">${expr.trim()}</pre>`);
    }
    return `\n\n@@MATH_TOKEN_${idx}@@\n\n`;
  });

  // Inline math: $ ... $
  text = text.replace(/(?<!\\)\$(?!\s)([^$\n]+?)(?<!\s)\$/g, (full, expr: string) => {
    // Skip pure numbers like $50
    if (/^\d+(?:[.,]\d+)?$/.test(expr.trim())) return full;
    const idx = mathBlocks.length;
    try {
      const rendered = katex.renderToString(expr.trim(), {
        displayMode: false,
        throwOnError: false,
        strict: false,
      });
      mathBlocks.push(`<span class="math-inline" dir="ltr">${rendered}</span>`);
    } catch {
      mathBlocks.push(`<code>${expr.trim()}</code>`);
    }
    return `@@MATH_TOKEN_${idx}@@`;
  });

  // Restore code blocks before marked parses
  text = text.replace(/@@CODE_TOKEN_(\d+)@@/g, (_, idx) => codeBlocks[Number(idx)] ?? "");

  let html = marked.parse(text) as string;

  // Restore math blocks (unwrap <p> around block math tokens)
  html = html.replace(/<p>\s*@@MATH_TOKEN_(\d+)@@\s*<\/p>/g, (_, idx) => mathBlocks[Number(idx)] ?? "");
  html = html.replace(/@@MATH_TOKEN_(\d+)@@/g, (_, idx) => mathBlocks[Number(idx)] ?? "");

  html = html.replace(/(<img\b[^>]*\bsrc=["'])(\/(?!\/)[^"']+)(["'])/gi, (_, pre, src, post) => `${pre}${withBase(src)}${post}`);

  return html;
}
