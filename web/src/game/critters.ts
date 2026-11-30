import type { CharacterId } from './characters';
import { CARDS } from './cards';

export type CritterKind = 'dog' | 'cat' | 'raccoon' | 'goose' | 'coyote' | 'bugs';

export interface CritterSpec {
  kind: CritterKind;
  look: string;
}

const STAGE_W = 260;
const STAGE_H = 210;

interface Coat {
  fur: string;
  deep: string;
  belly: string;
  ear: string;
  nose: string;
  eye: string;
  stroke: string;
  paw: string;
  tongue: string;
  collar?: string;
  stripe?: string;
  mask?: string;
  ring?: string;
  wing?: string;
  beak?: string;
}

interface Look {
  kind: CritterKind;
  young?: boolean;
  alpha?: boolean;
  coat: Coat;
  ear: 'flop' | 'point' | 'round';
  tail: 'dog' | 'cat' | 'ring' | 'brush';
  snout: number;
  thigh: number;
  shin: number;
  collar?: boolean;
  mask?: boolean;
  stripes?: boolean;
  blaze?: boolean;
  whiskers?: boolean;
  ruff?: boolean;
  claws?: boolean;
  whiteChest?: boolean;
}

const LOOKS: Record<string, Look> = {
  'dog:lead': {
    kind: 'dog',
    ear: 'flop',
    tail: 'dog',
    snout: 10,
    thigh: 20,
    shin: 13,
    collar: true,
    blaze: true,
    whiteChest: true,
    coat: {
      fur: '#f2b56a',
      deep: '#e09448',
      belly: '#fff6ee',
      ear: '#ffc2bc',
      nose: '#e88884',
      eye: '#6a4a32',
      stroke: '#a86a42',
      paw: '#f3d3ae',
      tongue: '#f29aa2',
      collar: '#ef7b68',
    },
  },
  'dog:stray': {
    kind: 'dog',
    ear: 'flop',
    tail: 'dog',
    snout: 9,
    thigh: 20,
    shin: 13,
    whiteChest: true,
    coat: {
      fur: '#c9aa90',
      deep: '#b08e72',
      belly: '#fff3e6',
      ear: '#f3bdb8',
      nose: '#d48884',
      eye: '#6a4a38',
      stroke: '#8d6a50',
      paw: '#e7c8a6',
      tongue: '#ee9aa2',
    },
  },
  'dog:yard': {
    kind: 'dog',
    ear: 'flop',
    tail: 'dog',
    snout: 10,
    thigh: 20,
    shin: 13,
    collar: true,
    whiteChest: true,
    coat: {
      fur: '#c49a78',
      deep: '#a67c58',
      belly: '#fff1e2',
      ear: '#f0b8b4',
      nose: '#d0807c',
      eye: '#5e4030',
      stroke: '#8a6248',
      paw: '#e8c4a4',
      tongue: '#ee98a0',
      collar: '#e07a62',
    },
  },
  'cat:barn': {
    kind: 'cat',
    ear: 'point',
    tail: 'cat',
    snout: 5,
    thigh: 14,
    shin: 10,
    stripes: true,
    whiskers: true,
    claws: true,
    whiteChest: true,
    coat: {
      fur: '#f6a24c',
      deep: '#ee8c38',
      belly: '#fff3e6',
      ear: '#ffc4c2',
      nose: '#ff9aa6',
      eye: '#7ed14a',
      stroke: '#d07030',
      paw: '#ffe4d0',
      tongue: '#f4a4ac',
      stripe: '#c85a18',
    },
  },
  'cat:kit': {
    kind: 'cat',
    young: true,
    ear: 'point',
    tail: 'cat',
    snout: 4,
    thigh: 13,
    shin: 9,
    stripes: true,
    whiskers: true,
    claws: true,
    whiteChest: true,
    coat: {
      fur: '#f8b15e',
      deep: '#f09840',
      belly: '#fff6ec',
      ear: '#ffd0cc',
      nose: '#ffa8b2',
      eye: '#8ed858',
      stroke: '#e08848',
      paw: '#ffe8d8',
      tongue: '#f6aab2',
      stripe: '#d06820',
    },
  },
  'cat:alley': {
    kind: 'cat',
    young: true,
    ear: 'point',
    tail: 'cat',
    snout: 4,
    thigh: 13,
    shin: 9,
    stripes: true,
    whiskers: true,
    claws: true,
    coat: {
      fur: '#e09458',
      deep: '#c87840',
      belly: '#ffe8d4',
      ear: '#f8b8b6',
      nose: '#f098a0',
      eye: '#74c44a',
      stroke: '#b06838',
      paw: '#f6d2b8',
      tongue: '#eea0a8',
      stripe: '#a85a22',
    },
  },
  'raccoon:bandit': {
    kind: 'raccoon',
    ear: 'round',
    tail: 'ring',
    snout: 8,
    thigh: 16,
    shin: 11,
    mask: true,
    whiskers: true,
    claws: true,
    coat: {
      fur: '#c5ced4',
      deep: '#8e989e',
      belly: '#fff8f3',
      ear: '#ffc6c2',
      nose: '#5c4544',
      eye: '#4a342e',
      stroke: '#6e787e',
      paw: '#4e4748',
      tongue: '#f0a4ac',
      mask: '#3c464c',
      ring: '#f7f1ea',
    },
  },
  'raccoon:dumpster': {
    kind: 'raccoon',
    ear: 'round',
    tail: 'ring',
    snout: 8,
    thigh: 16,
    shin: 11,
    mask: true,
    whiskers: true,
    claws: true,
    coat: {
      fur: '#b7c0b8',
      deep: '#7e8884',
      belly: '#f6f0e6',
      ear: '#f8c0bc',
      nose: '#4a3c3a',
      eye: '#3e302c',
      stroke: '#5e6864',
      paw: '#3e3a38',
      tongue: '#e8a0a8',
      mask: '#323a36',
      ring: '#efe8dc',
    },
  },
  'coyote:coyote': {
    kind: 'coyote',
    ear: 'point',
    tail: 'brush',
    snout: 15,
    thigh: 21,
    shin: 14,
    ruff: true,
    whiteChest: true,
    coat: {
      fur: '#e6c48a',
      deep: '#d0a868',
      belly: '#fff6ea',
      ear: '#ffc4bc',
      nose: '#6a4038',
      eye: '#7a5a30',
      stroke: '#b08458',
      paw: '#f6e0c4',
      tongue: '#f0a0a8',
    },
  },
  'coyote:alpha': {
    kind: 'coyote',
    alpha: true,
    ear: 'point',
    tail: 'brush',
    snout: 15,
    thigh: 21,
    shin: 14,
    ruff: true,
    whiteChest: true,
    coat: {
      fur: '#e2b46e',
      deep: '#c49248',
      belly: '#fff3e2',
      ear: '#f8b8b2',
      nose: '#5c3830',
      eye: '#6a4a28',
      stroke: '#a07040',
      paw: '#f0d4b0',
      tongue: '#ee9aa4',
    },
  },
  'coyote:night': {
    kind: 'coyote',
    alpha: true,
    ear: 'point',
    tail: 'brush',
    snout: 15,
    thigh: 21,
    shin: 14,
    ruff: true,
    whiteChest: true,
    coat: {
      fur: '#8e8680',
      deep: '#6a6460',
      belly: '#e6ddd4',
      ear: '#f0b4b4',
      nose: '#3a3030',
      eye: '#f0c56a',
      stroke: '#4e4844',
      paw: '#c8beb4',
      tongue: '#e098a0',
    },
  },
  'goose:goose': {
    kind: 'goose',
    ear: 'point',
    tail: 'dog',
    snout: 0,
    thigh: 0,
    shin: 0,
    coat: {
      fur: '#fffdf8',
      deep: '#f0e6da',
      belly: '#fff',
      ear: '#fff',
      nose: '#4a382e',
      eye: '#4a382e',
      stroke: '#c4a07a',
      paw: '#f0a03c',
      tongue: '#f0a03c',
      wing: '#f6ddb8',
      beak: '#f6a43c',
    },
  },
  'goose:guard': {
    kind: 'goose',
    ear: 'point',
    tail: 'dog',
    snout: 0,
    thigh: 0,
    shin: 0,
    coat: {
      fur: '#f7f4ee',
      deep: '#e4dcd0',
      belly: '#fff',
      ear: '#fff',
      nose: '#3a3028',
      eye: '#3a3028',
      stroke: '#b89068',
      paw: '#e89428',
      tongue: '#e89428',
      wing: '#e7d2b0',
      beak: '#f09a30',
    },
  },
  'bugs:fleas': {
    kind: 'bugs',
    ear: 'point',
    tail: 'dog',
    snout: 0,
    thigh: 0,
    shin: 0,
    coat: {
      fur: '#e0a06a',
      deep: '#c47848',
      belly: '#ffe0c4',
      ear: '#ffc2bc',
      nose: '#6a4030',
      eye: '#3a2a22',
      stroke: '#a86840',
      paw: '#c47848',
      tongue: '#f0a0a8',
    },
  },
};

interface QuadLayout {
  tail: [number, number];
  hindFar: [number, number];
  hindNear: [number, number];
  foreFar: [number, number];
  foreNear: [number, number];
  body: [number, number];
  neck: [number, number];
  shadow: [number, number];
}

const LAYOUT: Record<'dog' | 'cat' | 'raccoon' | 'coyote', QuadLayout> = {
  dog: {
    tail: [86, 128],
    hindFar: [90, 148],
    hindNear: [104, 154],
    foreFar: [156, 146],
    foreNear: [170, 152],
    body: [70, 152],
    neck: [164, 114],
    shadow: [64, 132],
  },
  cat: {
    tail: [114, 116],
    hindFar: [108, 158],
    hindNear: [120, 164],
    foreFar: [154, 156],
    foreNear: [166, 162],
    body: [96, 160],
    neck: [158, 128],
    shadow: [88, 116],
  },
  raccoon: {
    tail: [102, 128],
    hindFar: [104, 156],
    hindNear: [116, 162],
    foreFar: [156, 154],
    foreNear: [168, 160],
    body: [90, 158],
    neck: [160, 124],
    shadow: [78, 124],
  },
  coyote: {
    tail: [90, 124],
    hindFar: [86, 146],
    hindNear: [100, 152],
    foreFar: [164, 144],
    foreNear: [178, 150],
    body: [64, 148],
    neck: [170, 108],
    shadow: [60, 142],
  },
};

function n(value: number): string {
  return (Math.round(value * 10) / 10).toString();
}

function part(x: number, y: number, w: number, h: number, body: string): string {
  return `<svg class="part" xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}" style="left:${x}px;top:${y}px">${body}</svg>`;
}

function pivot(x: number, y: number, inner: string): string {
  return `<div class="pivot" style="left:${x}px;top:${y}px">${inner}</div>`;
}

function joint(cls: string, inner: string): string {
  return `<div class="j ${cls}">${inner}</div>`;
}

function stroke(color: string, width = 2.4): string {
  return `stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;
}

function neckReach(kind: CritterKind): number {
  if (kind === 'cat' || kind === 'raccoon') return 8;
  if (kind === 'coyote') return 11;
  return 10;
}

function thighSvg(len: number, fur: string, line: string): string {
  return part(
    -16,
    -10,
    34,
    len + 18,
    `<path d="M -1 0
        C -14 4 -15 ${n(len * 0.62)} -8 ${n(len - 1)}
        C -2 ${n(len + 6)} 8 ${n(len + 6)} 12 ${n(len - 1)}
        C 16 ${n(len * 0.58)} 12 4 7 0 Z"
      fill="${fur}" ${stroke(line)}/>
     <path d="M 1 ${n(len * 0.22)} C -2 ${n(len * 0.48)} 0 ${n(len * 0.7)} 3 ${n(len * 0.78)}"
      fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity="0.28"/>`,
  );
}

function shinSvg(len: number, fur: string, line: string): string {
  return part(
    -11,
    -6,
    24,
    len + 14,
    `<path d="M -1 1
        C -9 3 -10 ${n(len * 0.65)} -5 ${len}
        C 0 ${n(len + 5)} 8 ${n(len + 4)} 10 ${len}
        C 12 ${n(len * 0.6)} 9 3 5 1 Z"
      fill="${fur}" ${stroke(line, 2.2)}/>`,
  );
}

function pawSvg(color: string, line: string, claws: boolean): string {
  const bean = '#f7a8b0';
  const beanLine = '#e09098';
  return part(
    -8,
    -8,
    40,
    24,
    `<ellipse cx="14" cy="5" rx="14" ry="7.4" fill="${color}" ${stroke(line, 2.2)}/>
     <ellipse cx="24.2" cy="-0.4" rx="3.3" ry="4" fill="${bean}" stroke="${beanLine}" stroke-width="1"/>
     <ellipse cx="17.6" cy="-2.6" rx="3" ry="3.7" fill="${bean}" stroke="${beanLine}" stroke-width="1"/>
     <ellipse cx="11.2" cy="-2.2" rx="2.8" ry="3.4" fill="${bean}" stroke="${beanLine}" stroke-width="1"/>
     <ellipse cx="15" cy="6.2" rx="5" ry="3.1" fill="${bean}"/>
     ${
       claws
         ? `<g class="claws" fill="none" stroke="#fff8f4" stroke-width="1.8" stroke-linecap="round">
              <path d="M24.2 -1 L32 -8"/><path d="M17.6 -3 L23 -11"/><path d="M11.2 -2.4 L15 -10"/>
            </g>`
         : ''
     }`,
  );
}

function leg(opts: {
  hip: string;
  mid: string;
  paw: string;
  thigh: number;
  shin: number;
  fur: string;
  deep: string;
  pawColor: string;
  line: string;
  claws?: boolean;
}): string {
  return joint(
    opts.hip,
    `${thighSvg(opts.thigh, opts.fur, opts.line)}
     ${pivot(
       2,
       opts.thigh - 3,
       joint(
         opts.mid,
         `${shinSvg(opts.shin, opts.fur, opts.line)}
          ${pivot(1, opts.shin - 2, joint(opts.paw, pawSvg(opts.pawColor, opts.line, !!opts.claws)))}`,
       ),
     )}`,
  );
}

function eyeMarkup(cx: number, cy: number, iris: string, lid: string, scale: number): string {
  const rx = 8.6 * scale;
  const ry = 9.6 * scale;
  return `<g class="eye">
    <ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx + 1.5)}" ry="${n(ry + 1.4)}" fill="#fff"/>
    <ellipse cx="${n(cx + 0.5)}" cy="${n(cy + 0.6)}" rx="${n(rx * 0.64)}" ry="${n(ry * 0.68)}" fill="${iris}"/>
    <ellipse cx="${n(cx + 0.8)}" cy="${n(cy + 1.3)}" rx="${n(rx * 0.32)}" ry="${n(ry * 0.38)}" fill="#2c241e"/>
    <ellipse cx="${n(cx - 2)}" cy="${n(cy - 2.8)}" rx="${n(rx * 0.28)}" ry="${n(ry * 0.24)}" fill="#fff"/>
    <ellipse cx="${n(cx + 2.5)}" cy="${n(cy + 2.8)}" rx="${n(rx * 0.12)}" ry="${n(ry * 0.11)}" fill="#fff"/>
    <ellipse class="lid" cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx + 1.9)}" ry="${n(ry + 1.8)}" fill="${lid}"/>
  </g>`;
}

function earSvg(kind: Look['ear'], coat: Coat, animal: CritterKind): string {
  if (kind === 'flop') {
    return part(
      -20,
      -4,
      36,
      50,
      `<path d="M 4 2 C -4 12 -18 28 -8 42 C 6 46 16 30 12 6 C 10 0 6 -2 4 2 Z" fill="${coat.fur}" ${stroke(coat.stroke)}/>
       <path d="M 4 10 C -2 18 -8 30 -2 36 C 6 34 10 22 8 12 Z" fill="${coat.ear}"/>`,
    );
  }
  if (kind === 'round') {
    const outer = coat.mask ?? coat.deep;
    return part(
      -12,
      -16,
      26,
      28,
      `<ellipse cx="2" cy="2" rx="11" ry="12" fill="${outer}" ${stroke(coat.stroke)}/>
       <ellipse cx="2" cy="3" rx="6.2" ry="7" fill="${coat.ear}"/>`,
    );
  }
  if (animal === 'cat') {
    return part(
      -14,
      -32,
      32,
      42,
      `<path d="M 2 8 C -2 -2 4 -22 13 -30 C 22 -22 26 0 18 8 C 14 12 6 12 2 8 Z" fill="${coat.fur}" ${stroke(coat.stroke)}/>
       <path d="M 7 6 C 6 -4 11 -16 13 -20 C 16 -14 18 -2 15 6 Z" fill="${coat.ear}"/>`,
    );
  }
  return part(
    -12,
    -36,
    26,
    46,
    `<path d="M 0 6 C -1 -6 4 -22 10 -28 C 16 -22 18 -4 14 6 C 10 10 4 10 0 6 Z" fill="${coat.fur}" ${stroke(coat.stroke)}/>
     <path d="M 4 4 C 4 -6 8 -16 10 -20 C 13 -14 14 -2 12 4 Z" fill="${coat.ear}"/>`,
  );
}

function tailSvg(look: Look): string {
  const coat = look.coat;
  if (look.tail === 'cat') {
    return joint(
      'j-tail',
      `${part(-16, -28, 30, 40, `<path d="M 8 8 C 2 0 -8 -6 -10 -16 C -6 -24 2 -22 4 -12 C 6 -4 10 2 8 8 Z" fill="${coat.fur}" ${stroke(coat.stroke, 2.2)}/>`)}
       ${pivot(
         -8,
         -18,
         joint(
           'j-tail2',
           `${part(-18, -22, 28, 30, `<path d="M 6 6 C 0 -2 -10 -4 -14 -12 C -10 -20 0 -16 2 -8 C 4 0 8 4 6 6 Z" fill="${coat.fur}" ${stroke(coat.stroke, 2.2)}/>`)}
            ${pivot(
              -12,
              -14,
              joint(
                'j-tail3',
                part(
                  -12,
                  -12,
                  22,
                  22,
                  `<ellipse cx="0" cy="0" rx="8" ry="7" fill="${coat.deep}" ${stroke(coat.stroke, 2)}/>`,
                ),
              ),
            )}`,
         ),
       )}`,
    );
  }
  if (look.tail === 'ring') {
    const light = coat.ring ?? coat.belly;
    const dark = coat.mask ?? coat.deep;
    return joint(
      'j-tail',
      part(
        -70,
        -88,
        100,
        110,
        `<path d="M 22 16 C 6 2 -10 -12 -22 -30 C -36 -50 -46 -66 -30 -74 C -14 -80 -4 -62 2 -44 C 10 -22 16 0 26 14 Z" fill="${light}" ${stroke(coat.stroke, 2.2)}/>
         <path d="M 14 8 C 4 -4 -2 -8 10 4 Z" fill="${dark}"/>
         <path d="M 2 -10 C -8 -24 -14 -30 0 -14 Z" fill="${dark}"/>
         <path d="M -12 -36 C -24 -52 -28 -62 -12 -48 Z" fill="${dark}"/>
         <ellipse cx="-28" cy="-66" rx="11" ry="9" fill="${dark}"/>`,
      ),
    );
  }
  if (look.tail === 'brush') {
    return joint(
      'j-tail',
      part(
        -78,
        -36,
        96,
        52,
        `<path d="M 14 6 C -4 2 -28 -6 -52 -4 C -74 0 -80 14 -60 18 C -36 22 -8 14 12 10 Z" fill="${coat.deep}" ${stroke(coat.stroke)}/>
         <path d="M 8 4 C -16 -6 -40 -8 -62 2" fill="none" stroke="${coat.fur}" stroke-width="11" stroke-linecap="round"/>
         <ellipse cx="-62" cy="2" rx="13" ry="10" fill="${coat.belly}" ${stroke(coat.stroke, 1.8)}/>`,
      ),
    );
  }
  return joint(
    'j-tail',
    part(
      -58,
      -46,
      74,
      58,
      `<path d="M 16 12 C 4 4 -12 -2 -30 -14 C -48 -28 -44 -46 -28 -40 C -8 -24 6 -2 18 10 Z" fill="${coat.fur}" ${stroke(coat.stroke)}/>
       <path d="M 8 6 C -6 -2 -22 -10 -34 -22" fill="none" stroke="${coat.belly}" stroke-width="7" stroke-linecap="round" opacity="0.85"/>
       <ellipse cx="-36" cy="-30" rx="13" ry="11" fill="${coat.belly}" ${stroke(coat.stroke, 1.8)}/>`,
    ),
  );
}

function headSvg(look: Look): string {
  const coat = look.coat;
  const cat = look.kind === 'cat';
  const coon = look.kind === 'raccoon';
  const yote = look.kind === 'coyote';
  const scale = look.young ? 1.08 : 1;
  const hx = 18;
  const hy = -34 * scale;
  const rx = (cat ? 32 : coon ? 30 : yote ? 28 : 29) * scale;
  const ry = rx * 0.94;
  const muz = (4 + look.snout) * scale;
  const mx = hx + rx * (yote ? 0.7 : 0.56);
  const my = hy + ry * 0.46;
  const mry = (cat ? 11 : 13) * scale;
  const muzzleFill = coat.belly;
  const ex = hx + rx * 0.2;
  const ey = hy - ry * 0.1;
  const eyeScale = (cat ? 1.16 : coon ? 1.08 : 1) * (look.young ? 1.05 : 1);
  const noseX = mx + muz * 0.62;
  const noseY = my - mry * 0.18;
  const jawX = mx - muz * 0.15;
  const jawY = my + mry * 0.15;
  const lid = look.mask && coat.mask ? coat.mask : coat.fur;
  const earFar: [number, number] =
    look.ear === 'flop'
      ? [hx - rx * 0.95, hy - ry * 0.15]
      : look.ear === 'round'
        ? [hx - rx * 0.42, hy - ry + 8]
        : [hx - rx * 0.22, hy - ry + 8];
  const earNear: [number, number] =
    look.ear === 'flop'
      ? [hx - rx * 0.28, hy - ry * 0.72]
      : look.ear === 'round'
        ? [hx + rx * 0.02, hy - ry + 2]
        : [hx + rx * 0.08, hy - ry + 2];
  const stripes = look.stripes
    ? `<g fill="none" stroke="${coat.stripe}" stroke-width="2.8" stroke-linecap="round" opacity="0.8">
         <path d="M ${n(hx - 8)} ${n(hy - 8)} Q ${n(hx - 2)} ${n(hy - 18)} ${n(hx + 2)} ${n(hy - 6)}"/>
         <path d="M ${n(hx + 2)} ${n(hy - 14)} Q ${n(hx + 8)} ${n(hy - 24)} ${n(hx + 12)} ${n(hy - 12)}"/>
       </g>`
    : '';
  const blaze = look.blaze
    ? `<path d="M ${n(hx - 2)} ${n(hy - ry + 10)} Q ${n(hx + 3)} ${n(hy - 4)} ${n(hx + 1)} ${n(hy + 8)}" fill="none" stroke="${coat.belly}" stroke-width="6" stroke-linecap="round"/>`
    : '';
  const mask =
    look.mask && coat.mask
      ? `<ellipse cx="${n(ex - 1)}" cy="${n(ey + 2)}" rx="${n(rx * 0.78)}" ry="${n(ry * 0.62)}" fill="${coat.mask}"/>
         <path d="M ${n(ex + 6)} ${n(ey + 6)} Q ${n((ex + noseX) / 2)} ${n(ey + 10)} ${n(noseX - 2)} ${n(noseY + 1)}" fill="none" stroke="${coat.mask}" stroke-width="7" stroke-linecap="round"/>`
      : '';
  const whiskers = look.whiskers
    ? `<g fill="none" stroke="#fffaf6" stroke-width="1.25" stroke-linecap="round" opacity="0.92">
         <path d="M ${n(noseX - 4)} ${n(noseY + 2)} Q ${n(noseX + 8)} ${n(noseY - 2)} ${n(noseX + 20)} ${n(noseY - 4)}"/>
         <path d="M ${n(noseX - 4)} ${n(noseY + 5)} Q ${n(noseX + 10)} ${n(noseY + 5)} ${n(noseX + 22)} ${n(noseY + 3)}"/>
         <path d="M ${n(noseX - 6)} ${n(noseY + 8)} Q ${n(noseX + 6)} ${n(noseY + 12)} ${n(noseX + 18)} ${n(noseY + 12)}"/>
       </g>`
    : '';
  const skull = part(
    hx - rx - 8,
    hy - ry - 16,
    rx + muz + 56,
    ry * 2 + 36,
    `<ellipse cx="${n(hx)}" cy="${n(hy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${coat.fur}" ${stroke(coat.stroke, 2.6)}/>
     ${blaze}
     ${stripes}
     <ellipse cx="${n(mx)}" cy="${n(my)}" rx="${n(muz)}" ry="${n(mry)}" fill="${muzzleFill}" ${stroke(coat.stroke, 2.2)}/>
     <ellipse cx="${n(mx - muz * 0.28)}" cy="${n(my - 1)}" rx="${n(muz * 0.62)}" ry="${n(mry * 0.72)}" fill="${muzzleFill}"/>
     <ellipse cx="${n(jawX + muz * 0.42)}" cy="${n(jawY + 1)}" rx="${n(muz * 0.4)}" ry="3.6" fill="#6d3a48"/>
     <ellipse cx="${n(hx - rx * 0.08)}" cy="${n(hy - ry * 0.32)}" rx="${n(rx * 0.42)}" ry="${n(ry * 0.24)}" fill="#fff" opacity="0.22"/>
     <ellipse cx="${n(hx + rx * 0.02)}" cy="${n(hy + ry * 0.34)}" rx="${n(rx * 0.3)}" ry="${n(ry * 0.16)}" fill="#ff9eb2" opacity="0.78"/>
     ${mask}
     ${eyeMarkup(ex, ey, coat.eye, lid, eyeScale)}
     <ellipse cx="${n(noseX)}" cy="${n(noseY)}" rx="${n(cat ? 4.4 : 5.2)}" ry="${n(cat ? 3.4 : 4)}" fill="${coat.nose}"/>
     <ellipse cx="${n(noseX - 1.4)}" cy="${n(noseY - 1.1)}" rx="1.5" ry="0.9" fill="#fff" opacity="0.55"/>
     ${whiskers}`,
  );
  const jaw = part(
    -4,
    -6,
    muz + 14,
    20,
    `<path d="M 0 -1 Q ${n(muz * 0.72)} -3 ${n(muz * 0.98)} 3 Q ${n(muz * 0.5)} 9 1 6 Z" fill="${muzzleFill}" ${stroke(coat.stroke, 2)}/>
     <ellipse class="tongue" cx="${n(muz * 0.4)}" cy="8" rx="4.4" ry="5.6" fill="${coat.tongue}"/>`,
  );
  return joint(
    'j-head',
    `${pivot(earFar[0], earFar[1], joint('j-ear j-ear-far', earSvg(look.ear, coat, look.kind)))}
     ${skull}
     ${pivot(earNear[0], earNear[1], joint('j-ear j-ear-near', earSvg(look.ear, coat, look.kind)))}
     ${pivot(jawX, jawY, joint('j-jaw', jaw))}
     <div class="muzzle" style="left:${n(noseX + 6)}px;top:${n(noseY)}px"></div>`,
  );
}

function bodySvg(look: Look): string {
  const coat = look.coat;
  const round = look.kind === 'cat' || look.kind === 'raccoon';
  const cx = round ? 50 : look.kind === 'coyote' ? 68 : 62;
  const cy = round ? -22 : -18;
  const rx = round ? 50 : look.kind === 'coyote' ? 66 : 58;
  const ry = round ? 36 : 34;
  const stripes = look.stripes
    ? `<g fill="none" stroke="${coat.stripe}" stroke-width="5" stroke-linecap="round" opacity="0.9">
         <path d="M ${n(cx - 22)} ${n(cy - 18)} Q ${n(cx - 14)} ${n(cy - 4)} ${n(cx - 24)} ${n(cy + 6)}"/>
         <path d="M ${n(cx - 6)} ${n(cy - 22)} Q ${n(cx + 2)} ${n(cy - 6)} ${n(cx - 8)} ${n(cy + 4)}"/>
         <path d="M ${n(cx + 10)} ${n(cy - 16)} Q ${n(cx + 16)} ${n(cy - 2)} ${n(cx + 8)} ${n(cy + 8)}"/>
       </g>`
    : '';
  return joint(
    'j-body',
    part(
      cx - rx - 6,
      cy - ry - 6,
      rx * 2 + 16,
      ry * 2 + 20,
      `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${coat.fur}" ${stroke(coat.stroke, 2.6)}/>
       ${stripes}
       <ellipse cx="${n(cx + rx * 0.2)}" cy="${n(cy + ry * 0.48)}" rx="${n(rx * 0.46)}" ry="${n(ry * 0.4)}" fill="${coat.belly}"/>
       <ellipse cx="${n(cx - rx * 0.18)}" cy="${n(cy - ry * 0.28)}" rx="${n(rx * 0.34)}" ry="${n(ry * 0.26)}" fill="#fff" opacity="0.22"/>`,
    ),
  );
}

function neckSvg(look: Look): string {
  const coat = look.coat;
  const reach = neckReach(look.kind);
  const hx = reach - 2;
  const hy = -reach + 6;
  const fluff = look.ruff
    ? `<ellipse cx="2" cy="8" rx="13" ry="10" fill="${coat.belly}"/>`
    : '';
  const chest = look.whiteChest
    ? `<ellipse cx="${n(reach * 0.4)}" cy="9" rx="15" ry="12" fill="${coat.belly}"/>`
    : '';
  const tagX = reach * 0.4;
  const collar =
    look.collar && coat.collar
      ? `<path d="M -3 7 Q ${n(tagX)} 17 ${n(reach * 0.86)} 6" fill="none" stroke="${coat.collar}" stroke-width="5.5" stroke-linecap="round"/>
         <path d="M ${n(tagX)} ${n(13)}
           C ${n(tagX - 3.6)} 9, ${n(tagX - 6.4)} 11.4, ${n(tagX)} 16.4
           C ${n(tagX + 6.4)} 11.4, ${n(tagX + 3.6)} 9, ${n(tagX)} 13 Z"
           fill="#e25d6c" stroke="${coat.stroke}" stroke-width="1"/>`
      : '';
  return part(
    -18,
    hy - 16,
    reach + 40,
    -hy + 40,
    `${fluff}
     <path d="M -6 14
        C -2 0 ${n(hx * 0.35)} ${n(hy + 12)} ${n(hx - 4)} ${n(hy + 4)}
        C ${n(hx + 4)} ${n(hy - 2)} ${n(hx + 8)} ${n(hy + 4)} ${n(hx + 10)} ${n(hy + 6)}
        L ${n(hx + 16)} ${n(hy + 18)}
        C ${n(hx * 0.4)} 12 10 22 4 18 Z" fill="${coat.fur}"/>
     ${chest}
     ${collar}
     <ellipse cx="${n(hx * 0.3)}" cy="${n(hy * 0.25)}" rx="9" ry="5" fill="#fff" opacity="0.16"/>`,
  );
}

function quadMarkup(look: Look): string {
  const layout = LAYOUT[look.kind as 'dog' | 'cat' | 'raccoon' | 'coyote'];
  const coat = look.coat;
  const reach = neckReach(look.kind);
  const limb = (hip: string, mid: string, paw: string, fur: string, claws = false) =>
    leg({
      hip,
      mid,
      paw,
      thigh: look.thigh,
      shin: look.shin,
      fur,
      deep: coat.deep,
      pawColor: coat.paw,
      line: coat.stroke,
      claws,
    });
  return `
    <div class="shadow" style="left:${layout.shadow[0]}px;width:${layout.shadow[1]}px"></div>
    <div class="j j-rig">
      ${pivot(layout.hindFar[0], layout.hindFar[1], limb('j-hind j-hind-far', 'j-hock j-hock-far', 'j-hpaw j-hpaw-far', coat.deep))}
      ${pivot(layout.foreFar[0], layout.foreFar[1], limb('j-fore j-fore-far', 'j-wrist j-wrist-far', 'j-fpaw j-fpaw-far', coat.deep))}
      ${pivot(layout.body[0], layout.body[1], bodySvg(look))}
      ${pivot(layout.tail[0], layout.tail[1], tailSvg(look))}
      ${pivot(layout.hindNear[0], layout.hindNear[1], limb('j-hind j-hind-near', 'j-hock j-hock-near', 'j-hpaw j-hpaw-near', coat.fur))}
      ${pivot(
        layout.neck[0],
        layout.neck[1],
        joint(
          'j-neck',
          `${neckSvg(look)}
           ${pivot(reach - 2, -reach + 6, headSvg(look))}`,
        ),
      )}
      ${pivot(
        layout.foreNear[0],
        layout.foreNear[1],
        limb('j-fore j-fore-near', 'j-wrist j-wrist-near', 'j-fpaw j-fpaw-near', coat.fur, !!look.claws),
      )}
      <div class="dust" style="left:${layout.foreNear[0] - 10}px;top:${layout.foreNear[1] + look.thigh + look.shin - 8}px"></div>
    </div>
  `;
}

function gooseFoot(color: string, line: string): string {
  return part(
    -16,
    -4,
    40,
    26,
    `<path d="M 8 2
        C 4 8 -6 12 -12 16
        C -2 15 4 16 8 17
        C 10 13 14 17 18 16
        C 24 14 22 8 16 4
        C 14 2 10 1 8 2 Z" fill="${color}" ${stroke(line, 2)}/>`,
  );
}

function gooseHead(coat: Coat, beak: string): string {
  return joint(
    'j-head',
    `${part(
      -22,
      -24,
      52,
      48,
      `<ellipse cx="8" cy="2" rx="20" ry="18" fill="${coat.fur}" ${stroke(coat.stroke, 2.5)}/>
       <ellipse cx="0" cy="8" rx="7" ry="4" fill="#ffb3c0" opacity="0.8"/>
       <ellipse cx="2" cy="-6" rx="9" ry="5" fill="#fff" opacity="0.35"/>
       ${eyeMarkup(14, -2, coat.eye, coat.fur, 1.05)}`,
    )}
     ${pivot(
       24,
       -1,
       joint(
         'j-beak',
         part(
           -2,
           -8,
           34,
           16,
           `<path d="M 0 1 C 10 -7 22 -5 30 1 C 22 6 10 6 0 4 Z" fill="${beak}" ${stroke(coat.stroke, 2)}/>
            <path d="M 6 -1 C 14 -3 20 -2 24 0" fill="none" stroke="#fff" stroke-width="2" opacity="0.5" stroke-linecap="round"/>`,
         ),
       ),
     )}
     ${pivot(
       24,
       5,
       joint(
         'j-jaw',
         part(
           -2,
           -3,
           28,
           14,
           `<path d="M 0 1 C 8 0 16 2 24 6 C 16 9 6 7 0 4 Z" fill="${beak}" ${stroke(coat.stroke, 1.8)}/>`,
         ),
       ),
     )}
     <div class="muzzle" style="left:52px;top:0"></div>`,
  );
}

function gooseMarkup(look: Look): string {
  const coat = look.coat;
  const wing = coat.wing ?? coat.deep;
  const beak = coat.beak ?? coat.paw;
  const wingSvg = part(
    -58,
    -14,
    66,
    42,
    `<path d="M 4 -2
        C -4 4 -22 2 -40 -2
        C -46 4 -36 12 -28 8
        C -30 16 -18 14 -12 8
        C -12 16 0 12 4 4 Z" fill="${wing}" ${stroke(coat.stroke, 2.2)}/>
     <path d="M -2 2 C -14 4 -26 2 -36 0" fill="none" stroke="${coat.deep}" stroke-width="2" stroke-linecap="round" opacity="0.65"/>`,
  );
  return `
    <div class="shadow" style="left:78px;width:120px"></div>
    <div class="j j-rig">
      ${pivot(
        108,
        150,
        joint(
          'j-tail',
          part(
            -28,
            -16,
            36,
            30,
            `<path d="M 6 6 C 0 0 -10 -2 -18 -8 C -12 -2 -4 2 4 8 Z" fill="${coat.fur}" ${stroke(coat.stroke, 2)}/>
             <path d="M 8 4 C 2 -2 -6 -6 -14 -12" fill="${wing}" ${stroke(coat.stroke, 2)}/>
             <path d="M 4 8 C -2 2 -8 -2 -16 -6" fill="${coat.fur}" ${stroke(coat.stroke, 1.8)}/>`,
          ),
        ),
      )}
      ${pivot(128, 186, joint('j-foot j-foot-far', gooseFoot(beak, coat.stroke)))}
      ${pivot(
        108,
        164,
        joint(
          'j-body',
          part(
            -4,
            -58,
            120,
            92,
            `<ellipse cx="48" cy="-6" rx="50" ry="42" fill="${coat.fur}" ${stroke(coat.stroke, 2.6)}/>
             <ellipse cx="58" cy="12" rx="28" ry="18" fill="${coat.belly}"/>
             <ellipse cx="34" cy="-22" rx="22" ry="12" fill="#fff" opacity="0.4"/>`,
          ),
        ),
      )}
      ${pivot(150, 156, joint('j-wing', wingSvg))}
      ${pivot(162, 188, joint('j-foot j-foot-near', gooseFoot(beak, coat.stroke)))}
      ${pivot(
        172,
        124,
        joint(
          'j-neck',
          `${part(
            -18,
            -40,
            42,
            56,
            `<path d="M -10 14 C -14 -2 -6 -22 0 -34 L 20 -26 C 12 -6 10 6 12 16 Z" fill="${coat.fur}"/>`,
          )}
           ${pivot(
             4,
             -30,
             joint(
               'j-neck2',
               `${part(
                 -16,
                 -36,
                 40,
                 48,
                 `<path d="M -6 10 C -10 -6 -2 -22 4 -32 L 22 -24 C 14 -6 12 6 10 12 Z" fill="${coat.fur}"/>`,
               )}
                ${pivot(8, -28, gooseHead(coat, beak))}`,
             ),
           )}`,
        ),
      )}
    </div>
  `;
}

function bugSvg(coat: Coat): string {
  return part(
    -18,
    -16,
    40,
    32,
    `<ellipse cx="-1" cy="4" rx="11" ry="7.6" fill="${coat.fur}" ${stroke(coat.stroke, 1.7)}/>
     <ellipse cx="-1" cy="5" rx="6.5" ry="4.2" fill="${coat.belly}" opacity="0.7"/>
     <ellipse cx="11" cy="1" rx="6.6" ry="6" fill="${coat.deep}" ${stroke(coat.stroke, 1.6)}/>
     <ellipse cx="9" cy="-1" rx="2.3" ry="2.5" fill="#fff"/>
     <ellipse cx="13.6" cy="-1" rx="2.3" ry="2.5" fill="#fff"/>
     <ellipse cx="9.4" cy="-0.6" rx="1.2" ry="1.35" fill="#2a211c"/>
     <ellipse cx="14" cy="-0.6" rx="1.2" ry="1.35" fill="#2a211c"/>
     <circle cx="8.8" cy="-1.5" r="0.55" fill="#fff"/>
     <circle cx="13.4" cy="-1.5" r="0.55" fill="#fff"/>
     <path d="M 9.6 2.6 Q 11.6 4.2 13.6 2.6" fill="none" stroke="${coat.stroke}" stroke-width="0.9" stroke-linecap="round"/>
     <ellipse cx="6.5" cy="3.2" rx="2.4" ry="1.4" fill="#ffb0bc" opacity="0.85"/>
     <path d="M 8 -4 Q 5 -11 2 -13" fill="none" stroke="${coat.stroke}" stroke-width="1.1" stroke-linecap="round"/>
     <circle cx="2" cy="-13" r="1.5" fill="${coat.ear}" ${stroke(coat.stroke, 0.8)}/>
     <path d="M 13 -4 Q 16 -11 19 -13" fill="none" stroke="${coat.stroke}" stroke-width="1.1" stroke-linecap="round"/>
     <circle cx="19" cy="-13" r="1.5" fill="${coat.ear}" ${stroke(coat.stroke, 0.8)}/>
     <g fill="none" stroke="${coat.stroke}" stroke-width="1.15" stroke-linecap="round" opacity="0.75">
       <path d="M -6 7 L -11 12"/><path d="M -1 9 L -1 14"/><path d="M 4 7 L 8 12"/>
     </g>`,
  );
}

function bugsMarkup(look: Look): string {
  const spots: [number, number][] = [
    [78, 156],
    [118, 172],
    [154, 146],
    [188, 168],
    [214, 150],
    [132, 128],
  ];
  return `
    <div class="shadow" style="left:70px;width:160px"></div>
    <div class="j j-rig">
      ${spots
        .map(
          ([x, y], i) =>
            `<div class="bug bug-${i + 1}" style="left:${x}px;top:${y}px">${bugSvg(look.coat)}</div>`,
        )
        .join('')}
      <div class="muzzle" style="left:160px;top:150px"></div>
    </div>
  `;
}

function stageFor(look: Look): string {
  if (look.kind === 'goose') return gooseMarkup(look);
  if (look.kind === 'bugs') return bugsMarkup(look);
  return quadMarkup(look);
}

export function critterForHero(id: CharacterId): CritterSpec {
  return id === 'cat' ? { kind: 'cat', look: 'barn' } : { kind: 'dog', look: 'lead' };
}

export function critterForEnemy(defId: string): CritterSpec | null {
  const table: Record<string, CritterSpec> = {
    raccoon: { kind: 'raccoon', look: 'bandit' },
    raccoon2: { kind: 'raccoon', look: 'dumpster' },
    stray: { kind: 'dog', look: 'stray' },
    stray2: { kind: 'dog', look: 'yard' },
    kit: { kind: 'cat', look: 'kit' },
    kit2: { kind: 'cat', look: 'alley' },
    goose: { kind: 'goose', look: 'goose' },
    goose2: { kind: 'goose', look: 'guard' },
    coyote: { kind: 'coyote', look: 'coyote' },
    coyote2: { kind: 'coyote', look: 'alpha' },
    night: { kind: 'coyote', look: 'night' },
    fleas: { kind: 'bugs', look: 'fleas' },
  };
  return table[defId] ?? null;
}

export function critterHtml(spec: CritterSpec, opts?: { face?: boolean; shade?: boolean; down?: boolean }): string {
  const look = LOOKS[`${spec.kind}:${spec.look}`] ?? LOOKS['dog:lead']!;
  const cls = [
    'sprite',
    'puppet',
    `puppet-${spec.kind}`,
    `look-${spec.look}`,
    opts?.face ? 'face-flip' : '',
    opts?.shade ? 'is-shade' : '',
    opts?.down ? 'pose-faint' : '',
    look.young ? 'is-young' : '',
    look.alpha ? 'is-alpha' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return `<div class="${cls}" data-kind="${spec.kind}" data-look="${spec.look}">
    <div class="stage" style="width:${STAGE_W}px;height:${STAGE_H}px">${stageFor(look)}</div>
  </div>`;
}

const DOG_POSE: Record<string, string> = {
  nip: 'bite',
  brace: 'brace',
  bark: 'bark',
  pack_leader: 'howl',
  bouncy_corgi: 'bite',
  howl: 'howl',
  rally: 'bark',
  alpha_lunge: 'pounce',
  guard_dog: 'brace',
  shepherd: 'bite',
  play_bow: 'bow',
  night_watch: 'brace',
  bed_down: 'brace',
  herding_nudge: 'bite',
  clicker: 'bark',
  fence_run: 'pounce',
  double_walk: 'bite',
  fetch: 'pounce',
  shake: 'shake',
  treat: 'bow',
  flutter: 'bite',
  ferret_bite: 'bite',
};

const CAT_POSE: Record<string, string> = {
  scratch: 'scratch',
  perch: 'brace',
  pounce: 'pounce',
  swat: 'scratch',
  hairball: 'hairball',
  slink: 'brace',
  alley: 'scratch',
  lick: 'lick',
  ambush: 'pounce',
  yarn: 'bow',
  back_arch: 'hiss',
  corner: 'scratch',
  plague: 'hairball',
  black_cat: 'hiss',
};

/** Pose for a "Play Bark." / "Play Bark+." log line. */
export function poseForPlay(character: CharacterId, text: string): string | null {
  if (!text.startsWith('Play ')) return null;
  const raw = text.slice(5).replace(/\.$/, '').replace(/\+$/, '');
  const def = CARDS.find((card) => card.name === raw);
  if (!def) return null;
  const table = character === 'cat' ? CAT_POSE : DOG_POSE;
  if (table[def.id]) return table[def.id]!;
  if (def.type === 'attack') return character === 'cat' ? 'scratch' : 'bite';
  if (def.type === 'power') return character === 'cat' ? 'hiss' : 'howl';
  return 'brace';
}

export function attackPose(kind: CritterKind): string {
  switch (kind) {
    case 'dog':
      return 'bite';
    case 'cat':
      return 'scratch';
    case 'raccoon':
      return 'swipe';
    case 'goose':
      return 'peck';
    case 'coyote':
      return 'bite';
    case 'bugs':
      return 'buzz';
  }
}

export function callPose(kind: CritterKind): string {
  switch (kind) {
    case 'dog':
      return 'bark';
    case 'cat':
      return 'hiss';
    case 'raccoon':
      return 'chatter';
    case 'goose':
      return 'honk';
    case 'coyote':
      return 'howl';
    case 'bugs':
      return 'buzz';
  }
}
