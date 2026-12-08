/**
 * Fetch and build static JSON algorithm datasets into public/algs/*.json
 * Sources:
 *  - SpeedCubeDB (OLL, PLL, F2L, COLL, CMLL, WV, SV, ELL, ZBLL)
 *  - SpeedCubingTips.eu (ZBLS Cas 1..41)
 */
import fs from "node:fs";
import path from "node:path";

interface AlgCaseRecord {
  id: string;
  set: string;
  group: string;
  name: string;
  algs: string[];
  setup?: string;
  diagramMode: "OLL" | "PLL" | "FULL" | "F2L";
  proCategory?: string;
  proCaseName?: string;
  source?: string;
}

const OUT_DIR = path.resolve(process.cwd(), "public/algs");
fs.mkdirSync(OUT_DIR, { recursive: true });

function cleanHtmlText(s: string): string {
  return s
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#0?39;|&apos;|&#8217;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeAlg(raw: string): string {
  return raw
    .replace(/[()[\]]/g, " ")
    .replace(/’|`/g, "'")
    .replace(/\bRw/g, "r")
    .replace(/\bLw/g, "l")
    .replace(/\bUw/g, "u")
    .replace(/\bDw/g, "d")
    .replace(/\bFw/g, "f")
    .replace(/\bBw/g, "b")
    .replace(/2'/g, "2")
    .replace(/\s+/g, " ")
    .trim();
}

// Map SpeedCubeDB OLL/PLL names to our recognizer's canonical names for Pro Recon linking
const OLL_PRO_NAMES: Record<string, string> = {
  "OLL 21": "OLL 21 (H)",
  "OLL 22": "OLL 22 (Pi)",
  "OLL 23": "OLL 23 (Headlights)",
  "OLL 24": "OLL 24 (Chameleon)",
  "OLL 25": "OLL 25 (Bowtie)",
  "OLL 26": "OLL 26 (Antisune)",
  "OLL 27": "OLL 27 (Sune)",
  "OLL 45": "OLL 45 (T)",
};

function mapPllProName(rawName: string): string {
  const clean = rawName.trim();
  if (clean.endsWith("Perm")) return clean;
  return `${clean} Perm`;
}

function parseSpeedCubeDbPage(
  html: string,
  setId: string,
  diagramMode: "OLL" | "PLL" | "FULL" | "F2L",
  groupPrefix = "",
): AlgCaseRecord[] {
  const results: AlgCaseRecord[] = [];
  // Split by singlealgorithm blocks
  const blocks = html.split(/<div[^>]*class="[^"]*singlealgorithm[^"]*"/i).slice(1);

  for (const block of blocks) {
    const subgroupMatch = block.match(/data-subgroup="([^"]*)"/i);
    const algNameMatch = block.match(/data-alg="([^"]*)"/i);
    if (!algNameMatch) continue;

    const rawName = cleanHtmlText(algNameMatch[1]).replace(/_/g, " ");
    const rawGroup = subgroupMatch ? cleanHtmlText(subgroupMatch[1]) : setId.toUpperCase();
    const group = groupPrefix ? `${groupPrefix}${rawGroup ? ` — ${rawGroup}` : ""}` : rawGroup || setId.toUpperCase();

    // Extract setup if present
    const setupMatch = block.match(/<div[^>]*class="[^"]*setup-case[^"]*"[^>]*>[\s\S]*?<\/div>\s*([^<]+)/i)
      ?? block.match(/<div[^>]*class="[^"]*setup-case[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
    let setup = "";
    if (setupMatch) {
      setup = normalizeAlg(cleanHtmlText(setupMatch[1]).replace(/^setup:\s*/i, ""));
    }

    // Extract algs from <div class="formatted-alg">...</div>
    const algs: string[] = [];
    const seen = new Set<string>();
    const algMatches = block.matchAll(/class=["'][^"']*formatted-alg[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi);
    for (const m of algMatches) {
      const norm = normalizeAlg(cleanHtmlText(m[1]));
      if (norm && !seen.has(norm) && /^[RLUDFBrludfbMESxyz2' ]+$/.test(norm)) {
        seen.add(norm);
        algs.push(norm);
        if (algs.length >= 4) break;
      }
    }

    if (algs.length === 0) continue;

    const slug = `${setId}-${rawName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    let proCategory: string | undefined;
    let proCaseName: string | undefined;

    if (setId === "oll") {
      proCategory = "OLL";
      proCaseName = OLL_PRO_NAMES[rawName] ?? rawName;
    } else if (setId === "pll") {
      proCategory = "PLL";
      proCaseName = mapPllProName(rawName);
    } else if (setId === "coll") {
      proCategory = "COLL";
    } else if (setId === "cmll") {
      proCategory = "CMLL";
    } else if (setId === "wv") {
      proCategory = "WV";
    } else if (setId === "ell") {
      proCategory = "ELL";
    } else if (setId === "zbll") {
      proCategory = "ZBLL";
    }

    results.push({
      id: slug,
      set: setId,
      group,
      name: setId === "pll" ? mapPllProName(rawName) : rawName,
      algs,
      setup: setup || undefined,
      diagramMode,
      proCategory,
      proCaseName,
      source: "SpeedCubeDB",
    });
  }
  return results;
}

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { "User-Agent": "recube-alg-builder/1.0 (https://github.com/warapolj/recube)" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

async function fetchSpeedCubeDbSets() {
  const simpleSets: Array<{ url: string; id: string; mode: "OLL" | "PLL" | "FULL" | "F2L" }> = [
    { url: "https://speedcubedb.com/a/3x3/OLL", id: "oll", mode: "OLL" },
    { url: "https://speedcubedb.com/a/3x3/PLL", id: "pll", mode: "PLL" },
    { url: "https://speedcubedb.com/a/3x3/F2L", id: "f2l", mode: "F2L" },
    { url: "https://speedcubedb.com/a/3x3/COLL", id: "coll", mode: "FULL" },
    { url: "https://speedcubedb.com/a/3x3/CMLL", id: "cmll", mode: "FULL" },
    { url: "https://speedcubedb.com/a/3x3/WV", id: "wv", mode: "OLL" },
    { url: "https://speedcubedb.com/a/3x3/SV", id: "sv", mode: "OLL" },
    { url: "https://speedcubedb.com/a/3x3/ELL", id: "ell", mode: "FULL" },
  ];

  for (const s of simpleSets) {
    const html = await fetchText(s.url);
    const items = parseSpeedCubeDbPage(html, s.id, s.mode);
    fs.writeFileSync(path.join(OUT_DIR, `${s.id}.json`), JSON.stringify(items));
    console.log(`Saved ${s.id}.json: ${items.length} cases`);
  }

  // ZBLL subsets (T, U, L, H, Pi, S, AS)
  const zbllSubsets = [
    { path: "ZBLLT", label: "T" },
    { path: "ZBLLU", label: "U" },
    { path: "ZBLLL", label: "L" },
    { path: "ZBLLH", label: "H" },
    { path: "ZBLLPi", label: "Pi" },
    { path: "ZBLLS", label: "Sune" },
    { path: "ZBLLAS", label: "Antisune" },
  ];
  const allZbll: AlgCaseRecord[] = [];
  for (const sub of zbllSubsets) {
    const html = await fetchText(`https://speedcubedb.com/a/3x3/${sub.path}`);
    const items = parseSpeedCubeDbPage(html, "zbll", "FULL", sub.label);
    allZbll.push(...items);
  }
  // Ensure unique IDs
  const seenIds = new Set<string>();
  const dedupZbll = allZbll.map((item, idx) => {
    let id = item.id;
    if (seenIds.has(id)) id = `${id}-${idx}`;
    seenIds.add(id);
    return { ...item, id };
  });
  fs.writeFileSync(path.join(OUT_DIR, "zbll.json"), JSON.stringify(dedupZbll));
  console.log(`Saved zbll.json: ${dedupZbll.length} cases`);
}

async function fetchZblsFromSpeedCubingTips() {
  const allZbls: AlgCaseRecord[] = [];
  // Fetch Cas 1..41 in parallel batches of 6
  const indices = Array.from({ length: 41 }, (_, i) => i + 1);
  for (let i = 0; i < indices.length; i += 6) {
    const batch = indices.slice(i, i + 6);
    const pages = await Promise.all(
      batch.map(async (num) => {
        try {
          const html = await fetchText(`https://www.speedcubingtips.eu/zbls-cas-${num}/`);
          return { num, html };
        } catch {
          return { num, html: "" };
        }
      }),
    );

    for (const { num, html } of pages) {
      if (!html) continue;
      const rows = html.matchAll(/<tr[^>]*class="row-\d+"[^>]*>([\s\S]*?)<\/tr>/gi);
      let subIdx = 1;
      for (const row of rows) {
        const tds = [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => m[1]);
        // Pairs of (diagramTd, algsTd) — table has 4 columns: col1+col2, col3+col4
        for (let c = 0; c + 1 < tds.length; c += 2) {
          const algsHtml = tds[c + 1];
          const rawLines = algsHtml
            .split(/<br\s*\/?>|\n/gi)
            .map((l) => normalizeAlg(cleanHtmlText(l)))
            .filter((l) => l.length >= 3 && /^[RLUDFBrludfbMESxyz2' ]+$/.test(l));

          const uniqueAlgs = [...new Set(rawLines)].slice(0, 4);
          if (uniqueAlgs.length === 0) continue;

          allZbls.push({
            id: `zbls-${num}-${subIdx}`,
            set: "zbls",
            group: `F2L Slot ${num}`,
            name: `ZBLS ${num}.${subIdx}`,
            algs: uniqueAlgs,
            diagramMode: "F2L",
            source: "SpeedCubingTips.eu",
          });
          subIdx++;
        }
      }
    }
  }
  fs.writeFileSync(path.join(OUT_DIR, "zbls.json"), JSON.stringify(allZbls));
  console.log(`Saved zbls.json: ${allZbls.length} cases`);
}

async function main() {
  await fetchSpeedCubeDbSets();
  await fetchZblsFromSpeedCubingTips();
  console.log("All algorithm sets fetched successfully!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
