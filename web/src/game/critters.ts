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
    snout: 12,
    thigh: 34,
    shin: 26,
    collar: true,
    blaze: true,
    whiteChest: true,
    coat: {
      fur: '#e0a15c',
      deep: '#c4843c',
      belly: '#fbf6ee',
      ear: '#c47a48',
      nose: '#3a2c28',
      eye: '#2c241c',
      stroke: '#6a4630',
      paw: '#fbf6ee',
      tongue: '#e58b92',
      collar: '#7a4328',
    },
  },
  'dog:stray': {
    kind: 'dog',
    ear: 'flop',
    tail: 'dog',
    snout: 11,
    thigh: 33,
    shin: 25,
    coat: {
      fur: '#a08b74',
      deep: '#756353',
      belly: '#efe4d4',
      ear: '#6a5344',
      nose: '#2a221c',
      eye: '#2c241c',
      stroke: '#4e3e32',
      paw: '#e4d5c4',
      tongue: '#d98990',
    },
  },
  'dog:yard': {
    kind: 'dog',
    ear: 'flop',
    tail: 'dog',
    snout: 12,
    thigh: 35,
    shin: 26,
    collar: true,
    coat: {
      fur: '#8d7460',
      deep: '#5e4a3c',
      belly: '#e6d8c8',
      ear: '#4e3c30',
      nose: '#241c18',
      eye: '#241c18',
      stroke: '#3e3228',
      paw: '#d9c8b4',
      tongue: '#d48990',
      collar: '#6b5344',
    },
  },
  'cat:barn': {
    kind: 'cat',
    ear: 'point',
    tail: 'cat',
    snout: 4,
    thigh: 24,
    shin: 18,
    stripes: true,
    whiskers: true,
    claws: true,
    whiteChest: true,
    coat: {
      fur: '#ee9242',
      deep: '#d06a28',
      belly: '#f8e7d2',
      ear: '#f0b0aa',
      nose: '#e89090',
      eye: '#7fbf45',
      stroke: '#8a4e24',
      paw: '#f6d2b4',
      tongue: '#f0a0a8',
      stripe: '#c45e1c',
    },
  },
  'cat:kit': {
    kind: 'cat',
    young: true,
    ear: 'point',
    tail: 'cat',
    snout: 3,
    thigh: 22,
    shin: 16,
    stripes: true,
    whiskers: true,
    claws: true,
    coat: {
      fur: '#f0a050',
      deep: '#e08438',
      belly: '#fbe8d4',
      ear: '#f2b8b4',
      nose: '#ee9898',
      eye: '#8ecf4e',
      stroke: '#a06030',
      paw: '#f8d8c0',
      tongue: '#f0a8ae',
      stripe: '#d87428',
    },
  },
  'cat:alley': {
    kind: 'cat',
    young: true,
    ear: 'point',
    tail: 'cat',
    snout: 3,
    thigh: 22,
    shin: 16,
    stripes: true,
    whiskers: true,
    claws: true,
    coat: {
      fur: '#c47a3c',
      deep: '#8a5428',
      belly: '#ead4bc',
      ear: '#d89898',
      nose: '#c87878',
      eye: '#6aaa38',
      stroke: '#6a3c1c',
      paw: '#e4c4a4',
      tongue: '#e098a0',
      stripe: '#6a3814',
    },
  },
  'raccoon:bandit': {
    kind: 'raccoon',
    ear: 'round',
    tail: 'ring',
    snout: 6,
    thigh: 26,
    shin: 20,
    mask: true,
    whiskers: true,
    claws: true,
    coat: {
      fur: '#a8aeb2',
      deep: '#6a7074',
      belly: '#f0ebe2',
      ear: '#3a3c3e',
      nose: '#2a2420',
      eye: '#1c1a18',
      stroke: '#3a3e40',
      paw: '#2e3032',
      tongue: '#e098a0',
      mask: '#2a2c2e',
      ring: '#d9d4ca',
    },
  },
  'raccoon:dumpster': {
    kind: 'raccoon',
    ear: 'round',
    tail: 'ring',
    snout: 6,
    thigh: 27,
    shin: 20,
    mask: true,
    whiskers: true,
    claws: true,
    coat: {
      fur: '#8e9490',
      deep: '#555c58',
      belly: '#e4ddd0',
      ear: '#2e3028',
      nose: '#241e1a',
      eye: '#161412',
      stroke: '#323634',
      paw: '#262824',
      tongue: '#d09098',
      mask: '#222420',
      ring: '#c8c2b6',
    },
  },
  'coyote:coyote': {
    kind: 'coyote',
    ear: 'point',
    tail: 'brush',
    snout: 16,
    thigh: 40,
    shin: 30,
    ruff: true,
    coat: {
      fur: '#d2b27a',
      deep: '#a68450',
      belly: '#f4ead8',
      ear: '#6e5434',
      nose: '#2c241c',
      eye: '#3a2e18',
      stroke: '#6a5438',
      paw: '#c8ae7c',
      tongue: '#e09098',
    },
  },
  'coyote:alpha': {
    kind: 'coyote',
    alpha: true,
    ear: 'point',
    tail: 'brush',
    snout: 17,
    thigh: 42,
    shin: 32,
    ruff: true,
    coat: {
      fur: '#c4a06a',
      deep: '#7a5a32',
      belly: '#f0e2cc',
      ear: '#5c4428',
      nose: '#241c14',
      eye: '#3a2c14',
      stroke: '#5c4830',
      paw: '#b89868',
      tongue: '#d88890',
    },
  },
  'coyote:night': {
    kind: 'coyote',
    alpha: true,
    ear: 'point',
    tail: 'brush',
    snout: 17,
    thigh: 42,
    shin: 32,
    ruff: true,
    coat: {
      fur: '#6e675e',
      deep: '#3e3a36',
      belly: '#b7aea2',
      ear: '#2a2624',
      nose: '#1a1614',
      eye: '#e2c27a',
      stroke: '#2c2824',
      paw: '#5c564e',
      tongue: '#c88890',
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
      fur: '#f7f5f0',
      deep: '#e4dfd4',
      belly: '#fff',
      ear: '#f7f5f0',
      nose: '#3a342c',
      eye: '#2a2420',
      stroke: '#8a8174',
      paw: '#e39a32',
      tongue: '#e39a32',
      wing: '#e6e1d6',
      beak: '#e39a32',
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
      fur: '#f3f1ea',
      deep: '#c8c2b4',
      belly: '#fff',
      ear: '#f3f1ea',
      nose: '#2a241c',
      eye: '#1c1814',
      stroke: '#6e675c',
      paw: '#d48420',
      tongue: '#d48420',
      wing: '#b7b1a4',
      beak: '#e08a28',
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
      fur: '#6a4e38',
      deep: '#3e2c22',
      belly: '#c4a484',
      ear: '#3e2c22',
      nose: '#2a1c14',
      eye: '#1a100c',
      stroke: '#3a2a20',
      paw: '#2a1c14',
      tongue: '#2a1c14',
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
  head: [number, number];
  shadow: [number, number];
}

const LAYOUT: Record<'dog' | 'cat' | 'raccoon' | 'coyote', QuadLayout> = {
  dog: {
    tail: [72, 124],
    hindFar: [96, 146],
    hindNear: [108, 150],
    foreFar: [168, 144],
    foreNear: [182, 148],
    body: [84, 142],
    neck: [178, 112],
    head: [14, -24],
    shadow: [78, 140],
  },
  cat: {
    tail: [92, 148],
    hindFar: [112, 162],
    hindNear: [124, 164],
    foreFar: [162, 160],
    foreNear: [174, 162],
    body: [100, 158],
    neck: [176, 140],
    head: [8, -22],
    shadow: [96, 110],
  },
  raccoon: {
    tail: [64, 150],
    hindFar: [108, 158],
    hindNear: [120, 162],
    foreFar: [166, 156],
    foreNear: [178, 160],
    body: [96, 154],
    neck: [176, 136],
    head: [10, -22],
    shadow: [84, 124],
  },
  coyote: {
    tail: [58, 116],
    hindFar: [90, 138],
    hindNear: [104, 142],
    foreFar: [176, 134],
    foreNear: [192, 138],
    body: [78, 132],
    neck: [184, 102],
    head: [16, -26],
    shadow: [70, 150],
  },
};

function part(x: number, y: number, w: number, h: number, body: string): string {
  return `<svg class="part" xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}" style="left:${x}px;top:${y}px">${body}</svg>`;
}

function pivot(x: number, y: number, inner: string): string {
  return `<div class="pivot" style="left:${x}px;top:${y}px">${inner}</div>`;
}

function joint(cls: string, inner: string): string {
  return `<div class="j ${cls}">${inner}</div>`;
}

function stroke(color: string, width = 1.5): string {
  return `stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;
}

function thighSvg(len: number, fur: string, line: string): string {
  return part(
    -14,
    -6,
    28,
    len + 10,
    `<path d="M -9 0 C -13 ${len * 0.4} -10 ${len * 0.78} -4 ${len} L 8 ${len} C 13 ${len * 0.72} 10 ${len * 0.32} 7 0 Z" fill="${fur}" ${stroke(line)}/>
     <path d="M -2 8 C -2 ${len * 0.45} 1 ${len * 0.7} 2 ${len * 0.84}" fill="none" stroke="#fff" stroke-width="2.4" opacity="0.22" stroke-linecap="round"/>`,
  );
}

function shinSvg(len: number, fur: string, line: string): string {
  return part(
    -8,
    -3,
    16,
    len + 6,
    `<path d="M -4 1 C -6 ${len * 0.45} -4 ${len * 0.8} -1 ${len} L 4 ${len} C 6 ${len * 0.72} 5 ${len * 0.4} 3 1 Z" fill="${fur}" ${stroke(line, 1.35)}/>`,
  );
}

function pawSvg(color: string, line: string, claws: boolean, beans: boolean): string {
  const bean = beans ? '#e7a0a4' : color;
  return part(
    -6,
    -6,
    32,
    18,
    `<ellipse cx="11" cy="5" rx="12" ry="5.6" fill="${color}" ${stroke(line, 1.3)}/>
     <ellipse cx="20" cy="1.5" rx="2.4" ry="3.1" fill="${bean}" ${stroke(line, 1)}/>
     <ellipse cx="15" cy="-1.4" rx="2.2" ry="2.8" fill="${bean}" ${stroke(line, 1)}/>
     <ellipse cx="10" cy="-1.6" rx="2.1" ry="2.6" fill="${bean}" ${stroke(line, 1)}/>
     ${beans ? `<ellipse cx="12" cy="5" rx="3.2" ry="2.2" fill="#e7a0a4" opacity="0.85"/>` : ''}
     ${
       claws
         ? `<g class="claws" fill="none" stroke="#f7f4ee" stroke-width="1.7" stroke-linecap="round">
              <path d="M20 0 L28 -7"/><path d="M15 -1.5 L21 -9"/><path d="M10 -1.5 L14 -9"/>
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
  beans?: boolean;
}): string {
  return joint(
    opts.hip,
    `${thighSvg(opts.thigh, opts.fur, opts.line)}
     ${pivot(
       2,
       opts.thigh - 3,
       joint(
         opts.mid,
         `${shinSvg(opts.shin, opts.deep, opts.line)}
          ${pivot(1, opts.shin - 2, joint(opts.paw, pawSvg(opts.pawColor, opts.line, !!opts.claws, !!opts.beans)))}`,
       ),
     )}`,
  );
}

function earSvg(kind: Look['ear'], coat: Coat): string {
  if (kind === 'flop') {
    return part(
      -8,
      -4,
      28,
      40,
      `<path d="M 4 0 C 0 12 -4 28 6 34 C 16 32 18 14 12 0 Z" fill="${coat.ear}" ${stroke(coat.stroke)}/>
       <path d="M 7 8 C 5 16 6 24 10 28" fill="none" stroke="${coat.belly}" stroke-width="3" opacity="0.7" stroke-linecap="round"/>`,
    );
  }
  if (kind === 'round') {
    return part(
      -2,
      -16,
      20,
      22,
      `<ellipse cx="8" cy="2" rx="8" ry="9" fill="${coat.fur}" ${stroke(coat.stroke)}/>
       <ellipse cx="8" cy="3" rx="4.5" ry="5.5" fill="${coat.ear}"/>`,
    );
  }
  return part(
    -2,
    -30,
    22,
    36,
    `<path d="M 1 4 L 8 -26 L 18 2 Z" fill="${coat.fur}" ${stroke(coat.stroke)}/>
     <path d="M 5 2 L 8 -16 L 14 1 Z" fill="${coat.ear}"/>`,
  );
}

function tailSvg(look: Look): string {
  const coat = look.coat;
  if (look.tail === 'cat') {
    return joint(
      'j-tail',
      `${part(-8, -8, 20, 28, `<path d="M 2 6 C -2 -2 -2 -8 2 -12 L 8 -8 C 4 -2 4 4 6 8 Z" fill="${coat.fur}" ${stroke(coat.stroke)}/>`)}
       ${pivot(
         -2,
         -14,
         joint(
           'j-tail2',
           `${part(-6, -8, 18, 24, `<path d="M 2 6 C 0 -2 2 -10 8 -12 L 12 -6 C 6 -2 4 4 6 8 Z" fill="${coat.deep}" ${stroke(coat.stroke)}/>`)}
            ${pivot(
              6,
              -12,
              joint(
                'j-tail3',
                part(
                  -6,
                  -10,
                  16,
                  16,
                  `<ellipse cx="2" cy="0" rx="6" ry="5" fill="${coat.fur}" ${stroke(coat.stroke)}/>`,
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
        -62,
        78,
        70,
        `<ellipse cx="-6" cy="-4" rx="11" ry="9" fill="${light}" ${stroke(coat.stroke, 1.2)}/>
         <ellipse cx="-20" cy="-14" rx="12" ry="10" fill="${dark}"/>
         <ellipse cx="-34" cy="-26" rx="12" ry="10" fill="${light}" ${stroke(coat.stroke, 1.1)}/>
         <ellipse cx="-46" cy="-38" rx="11" ry="9" fill="${dark}"/>
         <ellipse cx="-54" cy="-48" rx="8" ry="7" fill="${light}" ${stroke(coat.stroke, 1)}/>`,
      ),
    );
  }
  if (look.tail === 'brush') {
    return joint(
      'j-tail',
      part(
        -78,
        -36,
        84,
        48,
        `<path d="M 2 4 C -10 -2 -30 -6 -52 -2 C -70 2 -76 12 -62 16 C -40 18 -18 10 0 10 Z" fill="${coat.deep}" ${stroke(coat.stroke)}/>
         <path d="M -8 2 C -24 -8 -48 -10 -64 0" fill="none" stroke="${coat.fur}" stroke-width="6" stroke-linecap="round" opacity="0.85"/>`,
      ),
    );
  }
  return joint(
    'j-tail',
    part(
      -58,
      -40,
      64,
      48,
      `<path d="M 2 6 C -6 -4 -22 -8 -40 -22 C -48 -28 -44 -34 -34 -30 C -20 -18 -8 -6 0 2 Z" fill="${coat.fur}" ${stroke(coat.stroke)}/>
       <path d="M -6 0 C -18 -8 -32 -16 -40 -24" fill="none" stroke="${coat.belly}" stroke-width="3" opacity="0.55" stroke-linecap="round"/>`,
    ),
  );
}

function headSvg(look: Look): string {
  const coat = look.coat;
  const snout = 14 + look.snout;
  const mouthX = 8 + snout * 0.45;
  const noseX = 10 + snout;
  const whisker = look.whiskers
    ? `<g fill="none" stroke="${coat.stroke}" stroke-width="0.8" opacity="0.75" stroke-linecap="round">
         <path d="M ${noseX - 6} 2 L ${noseX + 14} -2"/>
         <path d="M ${noseX - 6} 5 L ${noseX + 16} 6"/>
         <path d="M ${noseX - 8} 0 L ${noseX + 12} -8"/>
       </g>`
    : '';
  const mask = look.mask
    ? `<path d="M -6 -12 Q 10 -18 26 -6 Q 22 8 8 8 Q -4 6 -6 -12 Z" fill="${coat.mask}"/>
       <ellipse cx="${mouthX}" cy="6" rx="${snout * 0.55 + 6}" ry="9" fill="${coat.belly}"/>`
    : '';
  const stripes = look.stripes
    ? `<path d="M -2 -14 Q 6 -22 14 -12" fill="none" stroke="${coat.stripe}" stroke-width="2.4" stroke-linecap="round"/>
       <path d="M 8 -16 Q 14 -24 20 -12" fill="none" stroke="${coat.stripe}" stroke-width="2.2" stroke-linecap="round"/>
       <path d="M 2 -6 Q 8 -2 4 4" fill="none" stroke="${coat.stripe}" stroke-width="2" opacity="0.8"/>`
    : '';
  const blaze = look.blaze
    ? `<path d="M 6 -16 Q 10 -4 8 4" fill="none" stroke="${coat.belly}" stroke-width="5" stroke-linecap="round"/>`
    : '';
  const skull = part(
    -24,
    -32,
    snout + 48,
    58,
    `${mask}
     <ellipse cx="6" cy="-2" rx="20" ry="16.5" fill="${coat.fur}" ${stroke(coat.stroke)}/>
     ${stripes}
     ${blaze}
     <ellipse cx="${mouthX}" cy="3" rx="${snout * 0.48 + 4}" ry="8.5" fill="${look.mask ? coat.belly : coat.fur}" ${stroke(coat.stroke, 1.2)}/>
     <ellipse cx="${mouthX}" cy="8" rx="8" ry="4" fill="#6e3040"/>
     <path d="M ${mouthX - 6} 6 Q ${mouthX} 10 ${noseX - 4} 5" fill="none" stroke="${coat.stroke}" stroke-width="1.15"/>
     <ellipse cx="${noseX}" cy="2" rx="4.4" ry="3.3" fill="${coat.nose}"/>
     <ellipse cx="${noseX - 1.2}" cy="1" rx="1.3" ry="0.8" fill="#fff" opacity="0.4"/>
     <g class="eye">
       <ellipse cx="16" cy="-6" rx="4.6" ry="5" fill="#f7f4ee"/>
       <ellipse cx="16.8" cy="-5.6" rx="2.5" ry="2.8" fill="${coat.eye}"/>
       <ellipse cx="17.6" cy="-6.8" rx="0.9" ry="0.9" fill="#fff"/>
       <ellipse class="lid" cx="16" cy="-6" rx="5.1" ry="5.4" fill="${coat.fur}"/>
     </g>
     ${whisker}`,
  );
  const jaw = part(
    -2,
    -3,
    snout + 8,
    18,
    `<path d="M 0 1 Q ${snout * 0.65} 0 ${snout * 0.9} 5 Q ${snout * 0.5} 9 1 6 Z" fill="${coat.belly}" ${stroke(coat.stroke, 1.2)}/>
     <path class="tongue" d="M 5 4 Q ${snout * 0.5} 16 ${snout * 0.3} 17 Q 2 10 5 4 Z" fill="${coat.tongue}"/>`,
  );
  return joint(
    'j-head',
    `${pivot(look.ear === 'flop' ? -8 : 0, look.ear === 'point' ? -8 : -6, joint('j-ear j-ear-far', earSvg(look.ear, coat)))}
     ${skull}
     ${pivot(look.ear === 'flop' ? 2 : 8, look.ear === 'point' ? -14 : -10, joint('j-ear j-ear-near', earSvg(look.ear, coat)))}
     ${pivot(mouthX - 8, 5, joint('j-jaw', jaw))}
     <div class="muzzle" style="left:${noseX + 4}px;top:2px"></div>`,
  );
}

function bodySvg(look: Look): string {
  const coat = look.coat;
  const round = look.kind === 'cat' || look.kind === 'raccoon';
  const path = round
    ? `M 14 4 C 4 -2 10 -28 46 -32 C 78 -36 100 -18 98 0 C 94 16 68 20 42 16 C 20 14 12 12 14 4 Z`
    : `M 16 6 C 8 -6 22 -32 62 -36 C 102 -40 124 -20 122 0 C 118 16 86 22 54 18 C 28 16 14 14 16 6 Z`;
  const box = round ? [-4, -42, 112, 70] : [-4, -46, 136, 76];
  const stripes = look.stripes
    ? `<g fill="none" stroke="${coat.stripe}" stroke-width="3" stroke-linecap="round" opacity="0.75">
         <path d="M 28 -34 Q 34 -16 26 -4"/>
         <path d="M 44 -40 Q 52 -18 42 0"/>
         <path d="M 62 -38 Q 68 -16 58 2"/>
         <path d="M 78 -30 Q 82 -12 74 4"/>
       </g>`
    : '';
  return joint(
    'j-body',
    part(
      box[0]!,
      box[1]!,
      box[2]!,
      box[3]!,
      `<path d="${path}" fill="${coat.fur}" ${stroke(coat.stroke)}/>
       ${stripes}
       <ellipse cx="${round ? 62 : 86}" cy="8" rx="${round ? 28 : 34}" ry="11" fill="${coat.belly}" opacity="0.95"/>
       <ellipse cx="${round ? 48 : 64}" cy="-18" rx="24" ry="8" fill="#fff" opacity="0.18"/>`,
    ),
  );
}

function neckSvg(look: Look): string {
  const coat = look.coat;
  const reach = look.kind === 'coyote' ? 28 : look.kind === 'cat' ? 16 : 22;
  return `${
    look.ruff
      ? part(-16, -20, 40, 36, `<ellipse cx="6" cy="0" rx="16" ry="14" fill="${coat.deep}"/>`)
      : ''
  }
  ${part(
    -8,
    -reach - 8,
    reach + 24,
    reach + 24,
    `<path d="M 0 8 C 4 -4 ${reach * 0.6} ${-reach + 6} ${reach} ${-reach + 4}
              L ${reach + 6} ${-reach + 14}
              C ${reach * 0.5} 2 8 12 0 14 Z" fill="${coat.fur}" ${stroke(coat.stroke)}/>
     ${look.whiteChest ? `<ellipse cx="${reach * 0.45}" cy="6" rx="11" ry="8" fill="${coat.belly}"/>` : ''}
     ${
       look.collar && coat.collar
         ? `<path d="M -1 5 Q ${reach * 0.45} 16 ${reach * 0.85} 4" fill="none" stroke="${coat.collar}" stroke-width="4.5" stroke-linecap="round"/>
            <circle cx="${reach * 0.42}" cy="14" r="3.3" fill="#d8a24a" stroke="${coat.stroke}" stroke-width="1"/>`
         : ''
     }`,
  )}`;
}

function quadMarkup(look: Look): string {
  const layout = LAYOUT[look.kind as 'dog' | 'cat' | 'raccoon' | 'coyote'];
  const coat = look.coat;
  const beans = look.kind === 'cat';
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
      beans,
    });
  return `
    <div class="shadow" style="left:${layout.shadow[0]}px;width:${layout.shadow[1]}px"></div>
    <div class="j j-rig">
      ${pivot(layout.tail[0], layout.tail[1], tailSvg(look))}
      ${pivot(layout.hindFar[0], layout.hindFar[1], limb('j-hind j-hind-far', 'j-hock j-hock-far', 'j-hpaw j-hpaw-far', coat.deep))}
      ${pivot(layout.foreFar[0], layout.foreFar[1], limb('j-fore j-fore-far', 'j-wrist j-wrist-far', 'j-fpaw j-fpaw-far', coat.deep))}
      ${pivot(layout.body[0], layout.body[1], bodySvg(look))}
      ${pivot(layout.hindNear[0], layout.hindNear[1], limb('j-hind j-hind-near', 'j-hock j-hock-near', 'j-hpaw j-hpaw-near', coat.fur))}
      ${pivot(
        layout.neck[0],
        layout.neck[1],
        joint(
          'j-neck',
          `${neckSvg(look)}
           ${pivot(layout.head[0], layout.head[1], headSvg(look))}`,
        ),
      )}
      ${pivot(
        layout.foreNear[0],
        layout.foreNear[1],
        limb('j-fore j-fore-near', 'j-wrist j-wrist-near', 'j-fpaw j-fpaw-near', coat.fur, !!look.claws),
      )}
      <div class="dust" style="left:${layout.foreNear[0] - 10}px;top:${layout.foreNear[1] + look.thigh + look.shin - 18}px"></div>
    </div>
  `;
}

function gooseMarkup(look: Look): string {
  const coat = look.coat;
  const wing = coat.wing ?? coat.deep;
  const beak = coat.beak ?? coat.paw;
  return `
    <div class="shadow" style="left:78px;width:120px"></div>
    <div class="j j-rig">
      ${pivot(
        86,
        152,
        joint(
          'j-tail',
          part(
            -8,
            -16,
            28,
            28,
            `<path d="M 18 10 C 8 0 -2 -4 0 -12 C 6 -6 14 0 20 6 Z" fill="${coat.fur}" ${stroke(coat.stroke)}/>`,
          ),
        ),
      )}
      ${pivot(
        118,
        146,
        joint(
          'j-wing',
          part(
            -8,
            -10,
            78,
            40,
            `<path d="M 0 6 C 16 16 46 16 64 2 C 48 20 18 24 0 12 Z" fill="${wing}" ${stroke(coat.stroke)}/>
             <path d="M 10 8 C 24 14 44 12 58 4" fill="none" stroke="${coat.deep}" stroke-width="2" opacity="0.7"/>`,
          ),
        ),
      )}
      ${pivot(
        124,
        168,
        joint(
          'j-foot j-foot-far',
          part(
            -16,
            -2,
            36,
            28,
            `<path d="M 2 0 L 4 14 L -10 18 L 2 16 L 8 20 L 14 16 L 16 20 L 18 14 Z" fill="${beak}" ${stroke(coat.stroke, 1.2)}/>`,
          ),
        ),
      )}
      ${pivot(
        108,
        156,
        joint(
          'j-body',
          part(
            -10,
            -40,
            120,
            70,
            `<ellipse cx="48" cy="8" rx="52" ry="28" fill="${coat.fur}" ${stroke(coat.stroke)}/>
             <ellipse cx="58" cy="16" rx="30" ry="12" fill="${coat.belly}" opacity="0.7"/>
             <ellipse cx="36" cy="-4" rx="22" ry="8" fill="#fff" opacity="0.2"/>`,
          ),
        ),
      )}
      ${pivot(
        150,
        170,
        joint(
          'j-foot j-foot-near',
          part(
            -16,
            -2,
            36,
            28,
            `<path d="M 2 0 L 4 14 L -10 18 L 2 16 L 8 20 L 14 16 L 16 20 L 18 14 Z" fill="${beak}" ${stroke(coat.stroke, 1.2)}/>`,
          ),
        ),
      )}
      ${pivot(
        168,
        132,
        joint(
          'j-neck',
          `${part(
            -10,
            -42,
            28,
            50,
            `<path d="M -6 6 C -8 -14 -2 -32 4 -38 L 12 -34 C 6 -16 4 0 6 8 Z" fill="${coat.fur}" ${stroke(coat.stroke)}/>`,
          )}
           ${pivot(
             6,
             -36,
             joint(
               'j-neck2',
               `${part(
                 -8,
                 -36,
                 24,
                 42,
                 `<path d="M -4 4 C -5 -12 0 -26 6 -32 L 12 -28 C 6 -12 4 0 5 6 Z" fill="${coat.fur}" ${stroke(coat.stroke)}/>`,
               )}
                ${pivot(
                  8,
                  -30,
                  joint(
                    'j-head',
                    `${part(
                      -14,
                      -16,
                      36,
                      32,
                      `<ellipse cx="6" cy="2" rx="13" ry="11" fill="${coat.fur}" ${stroke(coat.stroke)}/>
                       <path d="M -2 -8 Q 4 -14 10 -6" fill="none" stroke="${coat.deep}" stroke-width="2" stroke-linecap="round"/>
                       <g class="eye">
                         <ellipse cx="10" cy="-1" rx="3.4" ry="3.6" fill="#f7f4ee"/>
                         <ellipse cx="10.6" cy="-0.8" rx="1.8" ry="2" fill="${coat.eye}"/>
                         <ellipse cx="11.2" cy="-1.6" rx="0.7" ry="0.7" fill="#fff"/>
                         <ellipse class="lid" cx="10" cy="-1" rx="3.8" ry="4" fill="${coat.fur}"/>
                       </g>`,
                    )}
                     ${pivot(
                       16,
                       -2,
                       joint(
                         'j-beak',
                         part(
                           -2,
                           -6,
                           32,
                           12,
                           `<path d="M 0 2 L 26 -2 L 24 3 L 0 5 Z" fill="${beak}" ${stroke(coat.stroke, 1.15)}/>`,
                         ),
                       ),
                     )}
                     ${pivot(
                       16,
                       3,
                       joint(
                         'j-jaw',
                         part(
                           -2,
                           -2,
                           28,
                           12,
                           `<path d="M 0 1 L 22 4 L 20 7 L 0 5 Z" fill="${beak}" ${stroke(coat.stroke, 1.1)}/>`,
                         ),
                       ),
                     )}
                     <div class="muzzle" style="left:40px;top:0"></div>`,
                  ),
                )}`,
             ),
           )}`,
        ),
      )}
    </div>
  `;
}

function bugSvg(coat: Coat): string {
  return part(
    -14,
    -10,
    28,
    20,
    `<ellipse cx="-2" cy="1" rx="7" ry="4.4" fill="${coat.fur}" ${stroke(coat.stroke, 0.8)}/>
     <ellipse cx="6" cy="0" rx="3.2" ry="2.6" fill="${coat.deep}"/>
     <g fill="none" stroke="${coat.deep}" stroke-width="0.7" stroke-linecap="round">
       <path d="M -4 3 L -8 7"/><path d="M -1 4 L -2 8"/><path d="M 2 3 L 4 7"/>
       <path d="M -4 -1 L -9 -5"/><path d="M 0 -2 L -1 -6"/><path d="M 3 -1 L 6 -5"/>
     </g>`,
  );
}

function bugsMarkup(look: Look): string {
  const spots: [number, number][] = [
    [70, 150],
    [98, 168],
    [124, 142],
    [150, 170],
    [176, 148],
    [198, 166],
    [118, 128],
    [164, 124],
  ];
  return `
    <div class="shadow" style="left:64px;width:160px"></div>
    <div class="j j-rig">
      ${spots
        .map(
          ([x, y], i) =>
            `<div class="bug bug-${i + 1}" style="left:${x}px;top:${y}px">${bugSvg(look.coat)}</div>`,
        )
        .join('')}
      <div class="muzzle" style="left:150px;top:150px"></div>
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
