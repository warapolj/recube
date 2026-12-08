const WCA_MULTI_COUNTRY: Record<string, string> = {
  XA: "Multiple Countries (Asia)",
  XE: "Multiple Countries (Europe)",
  XF: "Multiple Countries (Africa)",
  XM: "Multiple Countries (Americas)",
  XN: "Multiple Countries (North America)",
  XO: "Multiple Countries (Oceania)",
  XS: "Multiple Countries (South America)",
  XW: "Multiple Countries (World)",
};

let regionDisplay: Intl.DisplayNames | null = null;
function getRegionDisplay(): Intl.DisplayNames | null {
  if (regionDisplay) return regionDisplay;
  try {
    regionDisplay = new Intl.DisplayNames(["en"], { type: "region" });
  } catch {
    regionDisplay = null;
  }
  return regionDisplay;
}

export function countryToFlag(iso2?: string | null): string {
  if (!iso2) return "";
  const code = iso2.trim().toUpperCase();
  if (WCA_MULTI_COUNTRY[code]) return "🌍";
  if (!/^[A-Z]{2}$/.test(code)) return "";
  const first = 0x1f1e6 + code.charCodeAt(0) - 65;
  const second = 0x1f1e6 + code.charCodeAt(1) - 65;
  return String.fromCodePoint(first, second);
}

export function countryToName(iso2?: string | null): string {
  if (!iso2) return "";
  const code = iso2.trim().toUpperCase();
  if (WCA_MULTI_COUNTRY[code]) return WCA_MULTI_COUNTRY[code];
  try {
    return getRegionDisplay()?.of(code) ?? code;
  } catch {
    return code;
  }
}
