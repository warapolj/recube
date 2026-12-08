/**
 * Fetch non-3x3 WCA puzzle algorithm sets from SpeedCubeDB into public/algs/*.json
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
  diagramMode: "OLL" | "PLL" | "FULL" | "F2L" | "NONE";
  source: string;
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

function normalizeAlg(raw: string, isSq1 = false): string {
  let s = raw.replace(/’|`/g, "'").replace(/2'/g, "2").replace(/\s+/g, " ").trim();
  if (!isSq1) {
    s = s.replace(/[()[\]]/g, " ").replace(/\s+/g, " ").trim();
  }
  return s;
}

function parseSpeedCubeDbPage(html: string, setId: string, isSq1 = false): AlgCaseRecord[] {
  const results: AlgCaseRecord[] = [];
  const blocks = html.split(/<div[^>]*class="[^"]*singlealgorithm[^"]*"/i).slice(1);
  const seenIds = new Set<string>();

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const subgroupMatch = block.match(/data-subgroup="([^"]*)"/i);
    const algNameMatch = block.match(/data-alg="([^"]*)"/i);
    if (!algNameMatch) continue;

    const rawName = cleanHtmlText(algNameMatch[1]).replace(/_/g, " ");
    const group = subgroupMatch ? cleanHtmlText(subgroupMatch[1]) || setId.toUpperCase() : setId.toUpperCase();

    const setupMatch =
      block.match(/<div[^>]*class="[^"]*setup-case[^"]*"[^>]*>[\s\S]*?<\/div>\s*([^<]+)/i) ??
      block.match(/<div[^>]*class="[^"]*setup-case[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
    let setup = "";
    if (setupMatch) {
      setup = normalizeAlg(cleanHtmlText(setupMatch[1]).replace(/^setup:\s*/i, ""), isSq1);
    }

    const algs: string[] = [];
    const seen = new Set<string>();
    const algMatches = block.matchAll(/class=["'][^"']*formatted-alg[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi);
    for (const m of algMatches) {
      const norm = normalizeAlg(cleanHtmlText(m[1]), isSq1);
      if (norm && !seen.has(norm) && norm.length >= 2) {
        seen.add(norm);
        algs.push(norm);
        if (algs.length >= 4) break;
      }
    }

    if (algs.length === 0) continue;

    let id = `${setId}-${rawName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    if (seenIds.has(id)) id = `${id}-${i}`;
    seenIds.add(id);

    results.push({
      id,
      set: setId,
      group,
      name: rawName,
      algs,
      setup: setup || undefined,
      diagramMode: "NONE",
      source: "SpeedCubeDB",
    });
  }

  return results;
}

const TARGETS: Array<{ url: string; id: string; isSq1?: boolean }> = [
  // 2x2
  { url: "https://speedcubedb.com/a/2x2/OrtegaOLL", id: "2x2-ortega-oll" },
  { url: "https://speedcubedb.com/a/2x2/OrtegaPBL", id: "2x2-ortega-pbl" },
  { url: "https://speedcubedb.com/a/2x2/CLL", id: "2x2-cll" },
  { url: "https://speedcubedb.com/a/2x2/EG1", id: "2x2-eg1" },
  { url: "https://speedcubedb.com/a/2x2/EG2", id: "2x2-eg2" },
  // 4x4
  { url: "https://speedcubedb.com/a/4x4/OLLParity", id: "4x4-oll-parity" },
  { url: "https://speedcubedb.com/a/4x4/PLLParity", id: "4x4-pll-parity" },
  // Pyraminx
  { url: "https://speedcubedb.com/a/Pyraminx/L3E", id: "pyra-l3e" },
  { url: "https://speedcubedb.com/a/Pyraminx/L4E", id: "pyra-l4e" },
  // Skewb
  { url: "https://speedcubedb.com/a/Skewb/SarahsAdvanced", id: "skewb-sarah" },
  // Megaminx
  { url: "https://speedcubedb.com/a/Megaminx/MegaminxEO", id: "mega-eo" },
  { url: "https://speedcubedb.com/a/Megaminx/MegaminxCO", id: "mega-co" },
  { url: "https://speedcubedb.com/a/Megaminx/MegaminxEP", id: "mega-ep" },
  { url: "https://speedcubedb.com/a/Megaminx/MegaminxCP", id: "mega-cp" },
  // Square-1
  { url: "https://speedcubedb.com/a/SQ1/SQ1CO", id: "sq1-co", isSq1: true },
  { url: "https://speedcubedb.com/a/SQ1/SQ1EO", id: "sq1-eo", isSq1: true },
  { url: "https://speedcubedb.com/a/SQ1/SQ1CP", id: "sq1-cp", isSq1: true },
  { url: "https://speedcubedb.com/a/SQ1/SQ1EP", id: "sq1-ep", isSq1: true },
  { url: "https://speedcubedb.com/a/SQ1/SQ1Parity", id: "sq1-parity", isSq1: true },
];

async function main() {
  for (const t of TARGETS) {
    try {
      const res = await fetch(t.url, {
        headers: { "User-Agent": "recube-alg-builder/1.0 (https://github.com/warapolj/recube)" },
      });
      if (!res.ok) {
        console.warn(`SKIP ${t.id}: HTTP ${res.status}`);
        continue;
      }
      const html = await res.text();
      const items = parseSpeedCubeDbPage(html, t.id, t.isSq1);
      fs.writeFileSync(path.join(OUT_DIR, `${t.id}.json`), JSON.stringify(items));
      console.log(`Saved ${t.id}.json: ${items.length} cases`);
    } catch (err) {
      console.warn(`ERROR ${t.id}:`, err);
    }
  }
}

main();
