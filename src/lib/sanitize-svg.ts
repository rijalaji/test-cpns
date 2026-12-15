/** Sanitizes static or stored SVG markup before inserting into the DOM. */
export function sanitizeSvg(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/<(iframe|object|embed|link|meta|base)\b[^>]*>([\s\S]*?<\/\1>)?/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|xlink:href)\s*=\s*(['"])\s*(javascript:|data:text\/html)[^'"]*\2/gi, '$1=$2#$2');
}
