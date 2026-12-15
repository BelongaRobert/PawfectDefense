import type { CritterKind, CritterSpec } from './critter-poses';

export type { CritterKind, CritterSpec } from './critter-poses';
export {
  attackPose,
  callPose,
  critterForEnemy,
  critterForHero,
  playMotion,
  poseForPlay,
  poseRepeatsPerHit,
} from './critter-poses';

import leadBody from '../assets/combat/parts/lead-body.webp';
import leadTail from '../assets/combat/parts/lead-tail.webp';
import leadHind from '../assets/combat/parts/lead-hind.webp';
import leadFore from '../assets/combat/parts/lead-fore.webp';
import leadHead from '../assets/combat/parts/lead-head.webp';
import leadJaw from '../assets/combat/parts/lead-jaw.webp';
import kitBody from '../assets/combat/parts/kit-body.webp';
import kitTail from '../assets/combat/parts/kit-tail.webp';
import kitHind from '../assets/combat/parts/kit-hind.webp';
import kitFore from '../assets/combat/parts/kit-fore.webp';
import kitHead from '../assets/combat/parts/kit-head.webp';
import kitJaw from '../assets/combat/parts/kit-jaw.webp';
import strayBody from '../assets/combat/parts/stray-body.webp';
import strayTail from '../assets/combat/parts/stray-tail.webp';
import strayHind from '../assets/combat/parts/stray-hind.webp';
import strayFore from '../assets/combat/parts/stray-fore.webp';
import strayHead from '../assets/combat/parts/stray-head.webp';
import strayJaw from '../assets/combat/parts/stray-jaw.webp';
import coyoteBody from '../assets/combat/parts/coyote-body.webp';
import coyoteTail from '../assets/combat/parts/coyote-tail.webp';
import coyoteHind from '../assets/combat/parts/coyote-hind.webp';
import coyoteFore from '../assets/combat/parts/coyote-fore.webp';
import coyoteHead from '../assets/combat/parts/coyote-head.webp';
import coyoteJaw from '../assets/combat/parts/coyote-jaw.webp';
import nightBody from '../assets/combat/parts/night-body.webp';
import nightTail from '../assets/combat/parts/night-tail.webp';
import nightHind from '../assets/combat/parts/night-hind.webp';
import nightFore from '../assets/combat/parts/night-fore.webp';
import nightHead from '../assets/combat/parts/night-head.webp';
import nightJaw from '../assets/combat/parts/night-jaw.webp';
import raccoonBody from '../assets/combat/parts/raccoon-body.webp';
import raccoonTail from '../assets/combat/parts/raccoon-tail.webp';
import raccoonFore from '../assets/combat/parts/raccoon-fore.webp';
import raccoonHead from '../assets/combat/parts/raccoon-head.webp';
import raccoonJaw from '../assets/combat/parts/raccoon-jaw.webp';
import gooseBody from '../assets/combat/parts/goose-body.webp';
import gooseWing from '../assets/combat/parts/goose-wing.webp';
import gooseFoot from '../assets/combat/parts/goose-foot.webp';
import gooseNeck from '../assets/combat/parts/goose-neck.webp';
import gooseBeak from '../assets/combat/parts/goose-beak.webp';
import fleasBody from '../assets/combat/parts/fleas-body.webp';
import fleasBug1 from '../assets/combat/parts/fleas-bug1.webp';
import fleasBug2 from '../assets/combat/parts/fleas-bug2.webp';
import fleasBug3 from '../assets/combat/parts/fleas-bug3.webp';
import fleasBug4 from '../assets/combat/parts/fleas-bug4.webp';

/** Painted portraits are 520px. Joints are pixel pivots on that square. */
const STAGE = 520;

interface Piece {
  cls: string;
  src: string;
  pivot: [number, number];
}

interface Art {
  facesRight: boolean;
  young?: boolean;
  alpha?: boolean;
  muzzle: [number, number];
  mouth?: [number, number];
  parts: Piece[];
}

function quad(
  body: string,
  tail: string,
  hind: string,
  fore: string,
  head: string,
  jaw: string,
  pivots: { tail: [number, number]; hind: [number, number]; fore: [number, number]; head: [number, number]; jaw: [number, number] },
): Piece[] {
  return [
    { cls: 'j j-tail', src: tail, pivot: pivots.tail },
    { cls: 'j j-body', src: body, pivot: [260, 320] },
    { cls: 'j j-hind-near', src: hind, pivot: pivots.hind },
    { cls: 'j j-fore-near', src: fore, pivot: pivots.fore },
    { cls: 'j j-head', src: head, pivot: pivots.head },
    { cls: 'j j-jaw', src: jaw, pivot: pivots.jaw },
  ];
}

const ARTS: Record<string, Art> = {
  lead: {
    facesRight: true,
    muzzle: [408, 142],
    mouth: [360, 168],
    parts: quad(leadBody, leadTail, leadHind, leadFore, leadHead, leadJaw, {
      tail: [92, 324],
      hind: [146, 372],
      fore: [352, 360],
      head: [268, 168],
      jaw: [336, 160],
    }),
  },
  kit: {
    facesRight: false,
    muzzle: [78, 188],
    mouth: [100, 196],
    parts: quad(kitBody, kitTail, kitHind, kitFore, kitHead, kitJaw, {
      tail: [348, 214],
      hind: [340, 336],
      fore: [168, 318],
      head: [178, 198],
      jaw: [118, 188],
    }),
  },
  stray: {
    facesRight: false,
    muzzle: [64, 168],
    mouth: [86, 176],
    parts: quad(strayBody, strayTail, strayHind, strayFore, strayHead, strayJaw, {
      tail: [404, 300],
      hind: [342, 354],
      fore: [188, 336],
      head: [176, 176],
      jaw: [104, 164],
    }),
  },
  coyote: {
    facesRight: false,
    muzzle: [52, 148],
    mouth: [78, 162],
    parts: quad(coyoteBody, coyoteTail, coyoteHind, coyoteFore, coyoteHead, coyoteJaw, {
      tail: [378, 304],
      hind: [344, 356],
      fore: [192, 328],
      head: [188, 164],
      jaw: [100, 152],
    }),
  },
  night: {
    facesRight: false,
    muzzle: [54, 154],
    mouth: [82, 168],
    parts: quad(nightBody, nightTail, nightHind, nightFore, nightHead, nightJaw, {
      tail: [384, 308],
      hind: [348, 360],
      fore: [190, 332],
      head: [192, 170],
      jaw: [104, 158],
    }),
  },
  raccoon: {
    facesRight: false,
    muzzle: [176, 142],
    mouth: [186, 156],
    parts: [
      { cls: 'j j-tail', src: raccoonTail, pivot: [304, 348] },
      { cls: 'j j-body', src: raccoonBody, pivot: [260, 320] },
      { cls: 'j j-fore-near', src: raccoonFore, pivot: [166, 186] },
      { cls: 'j j-head', src: raccoonHead, pivot: [240, 168] },
      { cls: 'j j-jaw', src: raccoonJaw, pivot: [204, 144] },
    ],
  },
  goose: {
    facesRight: false,
    muzzle: [56, 164],
    mouth: [78, 170],
    parts: [
      { cls: 'j j-wing', src: gooseWing, pivot: [308, 176] },
      { cls: 'j j-body', src: gooseBody, pivot: [260, 340] },
      { cls: 'j j-foot-near', src: gooseFoot, pivot: [346, 400] },
      { cls: 'j j-neck', src: gooseNeck, pivot: [228, 258] },
      { cls: 'j j-beak', src: gooseBeak, pivot: [88, 164] },
    ],
  },
  fleas: {
    facesRight: true,
    muzzle: [160, 240],
    parts: [
      { cls: 'j j-body', src: fleasBody, pivot: [260, 280] },
      { cls: 'bug bug-1', src: fleasBug1, pivot: [140, 200] },
      { cls: 'bug bug-2', src: fleasBug2, pivot: [150, 280] },
      { cls: 'bug bug-3', src: fleasBug3, pivot: [160, 340] },
      { cls: 'bug bug-4', src: fleasBug4, pivot: [300, 190] },
    ],
  },
};

interface Look {
  kind: CritterKind;
  art: string;
  young?: boolean;
  alpha?: boolean;
}

const LOOKS: Record<string, Look> = {
  'dog:lead': { kind: 'dog', art: 'lead' },
  'dog:stray': { kind: 'dog', art: 'stray' },
  'dog:yard': { kind: 'dog', art: 'stray' },
  'cat:barn': { kind: 'cat', art: 'kit' },
  'cat:kit': { kind: 'cat', art: 'kit', young: true },
  'cat:alley': { kind: 'cat', art: 'kit', young: true },
  'raccoon:bandit': { kind: 'raccoon', art: 'raccoon' },
  'raccoon:dumpster': { kind: 'raccoon', art: 'raccoon' },
  'goose:goose': { kind: 'goose', art: 'goose' },
  'goose:guard': { kind: 'goose', art: 'goose' },
  'coyote:coyote': { kind: 'coyote', art: 'coyote' },
  'coyote:alpha': { kind: 'coyote', art: 'coyote', alpha: true },
  'coyote:night': { kind: 'coyote', art: 'night' },
  'bugs:fleas': { kind: 'bugs', art: 'fleas' },
};

function pct(px: number): string {
  return `${((px / STAGE) * 100).toFixed(2)}%`;
}

function pieceHtml(piece: Piece): string {
  const [x, y] = piece.pivot;
  return `<div class="${piece.cls}" style="transform-origin:${pct(x)} ${pct(y)}"><img src="${piece.src}" alt="" draggable="false" /></div>`;
}

export function critterHtml(spec: CritterSpec, opts?: { face?: boolean; shade?: boolean; down?: boolean }): string {
  const look = LOOKS[`${spec.kind}:${spec.look}`] ?? LOOKS['dog:lead']!;
  const art = ARTS[look.art] ?? ARTS.lead!;
  // Heroes stand on the left and face right. Enemies stand on the right and face left.
  const wantRight = !opts?.face;
  const flip = wantRight !== art.facesRight;
  const cls = [
    'sprite',
    'puppet',
    'cut',
    `puppet-${spec.kind}`,
    `look-${spec.look}`,
    flip ? 'face-flip' : '',
    opts?.shade ? 'is-shade' : '',
    opts?.down ? 'pose-faint' : '',
    look.young ? 'is-young' : '',
    look.alpha ? 'is-alpha' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const mouth = art.mouth
    ? `<div class="mouth" style="left:${pct(art.mouth[0])};top:${pct(art.mouth[1])}"></div>`
    : '';
  const [mx, my] = art.muzzle;
  // Jaw and beak sit over the mouth. Everything else is already in paint order.
  const under = art.parts.filter((part) => !part.cls.includes('jaw') && !part.cls.includes('beak'));
  const over = art.parts.filter((part) => part.cls.includes('jaw') || part.cls.includes('beak'));
  return `<div class="${cls} is-loading" data-kind="${spec.kind}" data-look="${spec.look}" style="--nose:${art.facesRight ? 1 : -1}">
    <div class="stage" style="width:${STAGE}px;height:${STAGE}px"><div class="j-rig">${under.map(pieceHtml).join('')}${mouth}${over.map(pieceHtml).join('')}<span class="muzzle" style="left:${pct(mx)};top:${pct(my)}"></span><span class="dust" style="left:${pct(mx)};top:86%"></span><span class="claws" aria-hidden="true"></span></div></div>
  </div>`;
}

export function revealCritters(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('.cut.is-loading').forEach((el) => {
    const imgs = [...el.querySelectorAll('img')];
    if (!imgs.length) {
      el.classList.remove('is-loading');
      return;
    }
    let left = imgs.length;
    const done = () => {
      left -= 1;
      if (left <= 0) el.classList.remove('is-loading');
    };
    for (const img of imgs) {
      if (img.complete) done();
      else {
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      }
    }
  });
}
