/**
 * Lightweight, zero-dependency 3x3x3 facelet simulator.
 * Face order: U (0..8), R (9..17), F (18..26), D (27..35), L (36..44), B (45..53).
 * Within each face, indices are row-major looking directly at the face:
 *   0 1 2
 *   3 4 5
 *   6 7 8
 */

export class Cube3x3 {
  // 0=U, 1=R, 2=F, 3=D, 4=L, 5=B
  stickers: Uint8Array;

  constructor(stickers?: Uint8Array) {
    if (stickers) {
      this.stickers = new Uint8Array(stickers);
    } else {
      this.stickers = new Uint8Array(54);
      for (let f = 0; f < 6; f++) {
        for (let i = 0; i < 9; i++) {
          this.stickers[f * 9 + i] = f;
        }
      }
    }
  }

  clone(): Cube3x3 {
    return new Cube3x3(this.stickers);
  }

  private cycle4(a: number, b: number, c: number, d: number): void {
    const s = this.stickers;
    const tmp = s[d];
    s[d] = s[c];
    s[c] = s[b];
    s[b] = s[a];
    s[a] = tmp;
  }

  private rotateFaceCW(f: number): void {
    const o = f * 9;
    this.cycle4(o + 0, o + 2, o + 8, o + 6);
    this.cycle4(o + 1, o + 5, o + 7, o + 3);
  }

  private moveU(): void {
    this.rotateFaceCW(0);
    // F top -> L top -> B top -> R top -> F top
    this.cycle4(18, 36, 45, 9);
    this.cycle4(19, 37, 46, 10);
    this.cycle4(20, 38, 47, 11);
  }

  private moveD(): void {
    this.rotateFaceCW(3);
    // F bot -> R bot -> B bot -> L bot -> F bot
    this.cycle4(24, 15, 51, 42);
    this.cycle4(25, 16, 52, 43);
    this.cycle4(26, 17, 53, 44);
  }

  private moveR(): void {
    this.rotateFaceCW(1);
    // U right -> B left (inv) -> D right -> F right -> U right
    this.cycle4(2, 51, 29, 20);
    this.cycle4(5, 48, 32, 23);
    this.cycle4(8, 45, 35, 26);
  }

  private moveL(): void {
    this.rotateFaceCW(4);
    // U left -> F left -> D left -> B right (inv) -> U left
    this.cycle4(0, 18, 27, 53);
    this.cycle4(3, 21, 30, 50);
    this.cycle4(6, 24, 33, 47);
  }

  private moveF(): void {
    this.rotateFaceCW(2);
    // U bot -> R left -> D top (inv) -> L right (inv) -> U bot
    this.cycle4(6, 9, 29, 44);
    this.cycle4(7, 12, 28, 41);
    this.cycle4(8, 15, 27, 38);
  }

  private moveB(): void {
    this.rotateFaceCW(5);
    // U top -> L left (inv) -> D bot -> R right (inv) -> U top
    this.cycle4(0, 42, 35, 11);
    this.cycle4(1, 39, 34, 14);
    this.cycle4(2, 36, 33, 17);
  }

  private moveM(): void {
    // Follows L direction: U mid -> F mid -> D mid -> B mid (inv) -> U mid
    this.cycle4(1, 19, 28, 52);
    this.cycle4(4, 22, 31, 49);
    this.cycle4(7, 25, 34, 46);
  }

  private moveE(): void {
    // Follows D direction: F mid -> R mid -> B mid -> L mid -> F mid
    this.cycle4(21, 12, 48, 39);
    this.cycle4(22, 13, 49, 40);
    this.cycle4(23, 14, 50, 41);
  }

  private moveS(): void {
    // Follows F direction: U mid -> R mid -> D mid (inv) -> L mid (inv) -> U mid
    this.cycle4(3, 10, 32, 43);
    this.cycle4(4, 13, 31, 40);
    this.cycle4(5, 16, 30, 37);
  }

  private moveX(): void {
    // Follows R: R, M', L'
    this.moveR();
    this.moveM();
    this.moveM();
    this.moveM();
    this.moveL();
    this.moveL();
    this.moveL();
  }

  private moveY(): void {
    // Follows U: U, E', D'
    this.moveU();
    this.moveE();
    this.moveE();
    this.moveE();
    this.moveD();
    this.moveD();
    this.moveD();
  }

  private moveZ(): void {
    // Follows F: F, S, B'
    this.moveF();
    this.moveS();
    this.moveB();
    this.moveB();
    this.moveB();
  }

  private applyBaseMove(base: string): boolean {
    switch (base) {
      case "U": this.moveU(); return true;
      case "D": this.moveD(); return true;
      case "R": this.moveR(); return true;
      case "L": this.moveL(); return true;
      case "F": this.moveF(); return true;
      case "B": this.moveB(); return true;
      case "M": this.moveM(); return true;
      case "E": this.moveE(); return true;
      case "S": this.moveS(); return true;
      case "x": this.moveX(); return true;
      case "y": this.moveY(); return true;
      case "z": this.moveZ(); return true;
      case "u": case "Uw": this.moveU(); this.moveE(); this.moveE(); this.moveE(); return true;
      case "d": case "Dw": this.moveD(); this.moveE(); return true;
      case "r": case "Rw": this.moveR(); this.moveM(); this.moveM(); this.moveM(); return true;
      case "l": case "Lw": this.moveL(); this.moveM(); return true;
      case "f": case "Fw": this.moveF(); this.moveS(); return true;
      case "b": case "Bw": this.moveB(); this.moveS(); this.moveS(); this.moveS(); return true;
      default: return false;
    }
  }

  applyMove(token: string): boolean {
    const clean = token.trim().replace(/[’`]/g, "'").replace(/[()[\]]/g, "");
    if (!clean) return false;
    const match = clean.match(/^([UDRLFBMESxyzudrlfb]w?)(2'?|'|2)?$/);
    if (!match) return false;
    const base = match[1];
    const mod = match[2] ?? "";
    let times = 1;
    if (mod === "'") times = 3;
    else if (mod === "2" || mod === "2'") times = 2;
    for (let i = 0; i < times; i++) {
      if (!this.applyBaseMove(base)) return false;
    }
    return true;
  }

  applyAlg(alg: string): void {
    const tokens = tokenizeMoves(alg);
    for (const token of tokens) {
      this.applyMove(token);
    }
  }
}

export function tokenizeMoves(alg: string): string[] {
  return alg
    .replace(/\/\/.*$/gm, "")
    .replace(/[’`]/g, "'")
    .replace(/[()[\],]/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => /^([UDRLFBMESxyzudrlfb]w?)(2'?|'|2)?$/.test(t));
}

export function invertAlg(alg: string): string {
  const tokens = tokenizeMoves(alg).reverse();
  return tokens
    .map((t) => {
      if (t.endsWith("2'")) return t.slice(0, -1);
      if (t.endsWith("2")) return t;
      if (t.endsWith("'")) return t.slice(0, -1);
      return `${t}'`;
    })
    .join(" ");
}
