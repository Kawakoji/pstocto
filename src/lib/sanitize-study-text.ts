const SUBSCRIPT: Record<string, string> = {
  "0": "₀",
  "1": "₁",
  "2": "₂",
  "3": "₃",
  "4": "₄",
  "5": "₅",
  "6": "₆",
  "7": "₇",
  "8": "₈",
  "9": "₉",
  n: "ₙ",
  i: "ᵢ",
  k: "ₖ",
  x: "ₓ",
  a: "ₐ",
  e: "ₑ",
  o: "ₒ",
  m: "ₘ",
  t: "ₜ",
};

const SUPERSCRIPT: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  n: "ⁿ",
  i: "ⁱ",
  "+": "⁺",
  "-": "⁻",
};

function toSubscript(value: string) {
  return value
    .split("")
    .map((char) => SUBSCRIPT[char] ?? char)
    .join("");
}

function toSuperscript(value: string) {
  const trimmed = value.trim();
  if (trimmed === "th" || trimmed === "ième" || trimmed === "ieme" || trimmed === "ème") {
    return "-ième";
  }
  return trimmed
    .split("")
    .map((char) => SUPERSCRIPT[char] ?? char)
    .join("");
}

function replaceKnownLatexCommands(input: string) {
  return input
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/\\mathrm\{([^}]*)\}/g, "$1")
    .replace(/\\mathbf\{([^}]*)\}/g, "$1")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)")
    .replace(/\\sqrt\{([^}]*)\}/g, "√($1)")
    .replace(/\\times/g, "×")
    .replace(/\\cdot/g, "·")
    .replace(/\\leq/g, "≤")
    .replace(/\\geq/g, "≥")
    .replace(/\\neq/g, "≠")
    .replace(/\\approx/g, "≈")
    .replace(/\\rightarrow/g, "→")
    .replace(/\\leftarrow/g, "←")
    .replace(/\\Rightarrow/g, "⇒")
    .replace(/\\alpha/g, "α")
    .replace(/\\beta/g, "β")
    .replace(/\\gamma/g, "γ")
    .replace(/\\delta/g, "δ")
    .replace(/\\Delta/g, "Δ")
    .replace(/\\pi/g, "π")
    .replace(/\\sum/g, "Σ")
    .replace(/\\infty/g, "∞")
    .replace(/\\left/g, "")
    .replace(/\\right/g, "")
    .replace(/\\,/g, " ")
    .replace(/\\\\/g, " ");
}

function applyScripts(input: string) {
  let out = input;
  out = out.replace(/([A-Za-z0-9])\^\{([^}]+)\}/g, (_, base, sup) => `${base}${toSuperscript(sup)}`);
  out = out.replace(/([A-Za-z0-9])\^([0-9n+\-])/g, (_, base, sup) => `${base}${toSuperscript(sup)}`);
  out = out.replace(/([A-Za-z0-9])_\{([^}]+)\}/g, (_, base, sub) => `${base}${toSubscript(sub)}`);
  out = out.replace(/([A-Za-z0-9])_([0-9a-zA-Z])/g, (_, base, sub) => `${base}${toSubscript(sub)}`);
  return out;
}

function simplifyLatexInner(expr: string) {
  let out = replaceKnownLatexCommands(expr.trim());
  out = applyScripts(out);
  out = out.replace(/\\([a-zA-Z]+)/g, "$1");
  out = out.replace(/\s+/g, " ").trim();
  return out;
}

function replaceMathSegments(text: string) {
  let out = text;
  out = out.replace(/\\\[([\s\S]*?)\\\]/g, (_, inner) => simplifyLatexInner(inner));
  out = out.replace(/\\\(([\s\S]*?)\\\)/g, (_, inner) => simplifyLatexInner(inner));
  out = out.replace(/\$\$([\s\S]*?)\$\$/g, (_, inner) => simplifyLatexInner(inner));
  out = out.replace(/\$([^$\n]+?)\$/g, (_, inner) => simplifyLatexInner(inner));
  return out;
}

/** Convertit le LaTeX courant en texte lisible pour lycée (sans $...$). */
export function sanitizeStudyText(text: string) {
  if (!text) return text;
  return replaceMathSegments(text);
}
