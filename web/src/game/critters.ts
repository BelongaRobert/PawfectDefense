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

import dogSheet from '../assets/combat/sprites/dog.png';
import catSheet from '../assets/combat/sprites/cat.png';
import calicoSheet from '../assets/combat/sprites/calico.png';
import straySheet from '../assets/combat/sprites/stray.png';
import raccoonSheet from '../assets/combat/sprites/raccoon.png';
import gooseSheet from '../assets/combat/sprites/goose.png';
import coyoteSheet from '../assets/combat/sprites/coyote.png';
import fleasSheet from '../assets/combat/sprites/fleas.png';
import vanSheet from '../assets/combat/sprites/van.png';
import truckSheet from '../assets/combat/sprites/truck.png';
import officerSheet from '../assets/combat/sprites/officer.png';
import wardenSheet from '../assets/combat/sprites/warden.png';
import poundSheet from '../assets/combat/sprites/pound.png';

interface Sheet {
  src: string;
  frames: number;
  cols: number;
  rows: number;
  /** Muzzle, as a fraction of the frame. Sheets face right. */
  muzzle: [number, number];
}

const SHEETS = {
  dog: { src: dogSheet, frames: 48, cols: 12, rows: 4, muzzle: [0.78, 0.34] },
  cat: { src: catSheet, frames: 64, cols: 12, rows: 6, muzzle: [0.76, 0.38] },
  calico: { src: calicoSheet, frames: 144, cols: 12, rows: 12, muzzle: [0.76, 0.4] },
  stray: { src: straySheet, frames: 48, cols: 12, rows: 4, muzzle: [0.78, 0.36] },
  raccoon: { src: raccoonSheet, frames: 72, cols: 12, rows: 6, muzzle: [0.74, 0.4] },
  goose: { src: gooseSheet, frames: 60, cols: 12, rows: 5, muzzle: [0.8, 0.42] },
  coyote: { src: coyoteSheet, frames: 48, cols: 12, rows: 4, muzzle: [0.8, 0.32] },
  fleas: { src: fleasSheet, frames: 16, cols: 12, rows: 2, muzzle: [0.62, 0.42] },
  van: { src: vanSheet, frames: 66, cols: 12, rows: 6, muzzle: [0.82, 0.48] },
  truck: { src: truckSheet, frames: 10, cols: 10, rows: 1, muzzle: [0.86, 0.46] },
  officer: { src: officerSheet, frames: 48, cols: 12, rows: 4, muzzle: [0.62, 0.28] },
  warden: { src: wardenSheet, frames: 48, cols: 12, rows: 4, muzzle: [0.62, 0.28] },
  pound: { src: poundSheet, frames: 66, cols: 12, rows: 6, muzzle: [0.7, 0.42] },
} as const satisfies Record<string, Sheet>;

type SheetId = keyof typeof SHEETS;

interface Look {
  kind: CritterKind;
  sheet: SheetId;
  young?: boolean;
  alpha?: boolean;
  night?: boolean;
}

const LOOKS: Record<string, Look> = {
  'dog:lead': { kind: 'dog', sheet: 'dog' },
  'dog:stray': { kind: 'dog', sheet: 'stray' },
  'dog:yard': { kind: 'dog', sheet: 'stray' },
  'cat:barn': { kind: 'cat', sheet: 'cat' },
  'cat:kit': { kind: 'cat', sheet: 'calico', young: true },
  'cat:alley': { kind: 'cat', sheet: 'calico', young: true },
  'raccoon:bandit': { kind: 'raccoon', sheet: 'raccoon' },
  'raccoon:dumpster': { kind: 'raccoon', sheet: 'raccoon' },
  'goose:goose': { kind: 'goose', sheet: 'goose' },
  'goose:guard': { kind: 'goose', sheet: 'goose' },
  'coyote:coyote': { kind: 'coyote', sheet: 'coyote' },
  'coyote:alpha': { kind: 'coyote', sheet: 'coyote', alpha: true },
  'coyote:night': { kind: 'coyote', sheet: 'coyote', night: true },
  'bugs:fleas': { kind: 'bugs', sheet: 'fleas' },
};

const PROPS: Record<string, { sheet: SheetId; shade?: boolean }> = {
  van: { sheet: 'van' },
  van2: { sheet: 'van', shade: true },
  pound_van: { sheet: 'van', shade: true },
  truck: { sheet: 'truck' },
  officer: { sheet: 'officer' },
  officer_b: { sheet: 'officer', shade: true },
  rookie: { sheet: 'officer' },
  warden: { sheet: 'warden' },
  captain: { sheet: 'warden', shade: true },
  pound: { sheet: 'pound' },
};

const FPS = 12;
let ticking = false;

function reduced(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function showFrame(art: HTMLElement, frame: number): void {
  const cols = Number(art.dataset.cols) || 1;
  const rows = Number(art.dataset.rows) || 1;
  const col = frame % cols;
  const row = Math.floor(frame / cols);
  const x = cols <= 1 ? 0 : (col / (cols - 1)) * 100;
  const y = rows <= 1 ? 0 : (row / (rows - 1)) * 100;
  art.style.backgroundPosition = `${x}% ${y}%`;
}

function tick(now: number): void {
  const arts = document.querySelectorAll<HTMLElement>('.critter-art');
  if (!arts.length) {
    ticking = false;
    return;
  }
  const freeze = reduced() || document.hidden;
  for (const art of arts) {
    const frames = Number(art.dataset.frames) || 1;
    const host = art.closest('.critter');
    const down = !!host?.classList.contains('pose-faint') || !!art.closest('.fighter.is-down');
    if (freeze || down || frames < 2) {
      showFrame(art, 0);
      continue;
    }
    if (!art.dataset.born) art.dataset.born = String(now);
    const elapsed = now - Number(art.dataset.born);
    showFrame(art, Math.floor(elapsed / (1000 / FPS)) % frames);
  }
  requestAnimationFrame(tick);
}

function ensureTicker(): void {
  if (ticking || typeof window === 'undefined') return;
  ticking = true;
  requestAnimationFrame(tick);
}

function spriteHtml(
  sheetId: SheetId,
  opts: {
    kind?: CritterKind;
    look?: string;
    face?: boolean;
    shade?: boolean;
    down?: boolean;
    young?: boolean;
    alpha?: boolean;
    night?: boolean;
  },
): string {
  const sheet = SHEETS[sheetId];
  // Heroes stand on the left and face right. Enemies stand on the right and face left.
  const flip = !!opts.face;
  const cls = [
    'sprite',
    'critter',
    opts.kind ? `critter-${opts.kind}` : 'critter-prop',
    opts.look ? `look-${opts.look}` : '',
    flip ? 'face-flip' : '',
    opts.shade || opts.night ? 'is-shade' : '',
    opts.night ? 'is-night' : '',
    opts.down ? 'pose-faint' : '',
    opts.young ? 'is-young' : '',
    opts.alpha ? 'is-alpha' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const [mx, my] = sheet.muzzle;
  const kindAttr = opts.kind ? ` data-kind="${opts.kind}"` : '';
  const lookAttr = opts.look ? ` data-look="${opts.look}"` : '';
  return `<div class="${cls}"${kindAttr}${lookAttr}>
    <div class="critter-art" data-frames="${sheet.frames}" data-cols="${sheet.cols}" data-rows="${sheet.rows}" style="--cols:${sheet.cols};--rows:${sheet.rows};background-image:url('${sheet.src}')"></div>
    <span class="muzzle" style="left:${(mx * 100).toFixed(1)}%;top:${(my * 100).toFixed(1)}%"></span>
  </div>`;
}

export function critterHtml(spec: CritterSpec, opts?: { face?: boolean; shade?: boolean; down?: boolean }): string {
  const look = LOOKS[`${spec.kind}:${spec.look}`] ?? LOOKS['dog:lead']!;
  return spriteHtml(look.sheet, {
    kind: spec.kind,
    look: spec.look,
    face: opts?.face,
    shade: opts?.shade,
    down: opts?.down,
    young: look.young,
    alpha: look.alpha,
    night: look.night,
  });
}

/** Officers, vans, and the pound. Same looping sheets as the animals. */
export function propHtml(defId: string, opts?: { face?: boolean; shade?: boolean; down?: boolean }): string {
  const prop = PROPS[defId] ?? PROPS.van!;
  return spriteHtml(prop.sheet, {
    face: opts?.face ?? true,
    shade: opts?.shade || prop.shade,
    down: opts?.down,
  });
}

export function revealCritters(_root: ParentNode = document): void {
  ensureTicker();
}
