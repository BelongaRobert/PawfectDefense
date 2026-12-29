import type { CritterKind } from './game/critters';
import { playAnimalSound, type AnimalSound } from './game/sfx';

const POSE_MS: Record<string, number> = {
  bark: 720,
  bite: 560,
  howl: 980,
  hairball: 900,
  scratch: 520,
  pounce: 680,
  peck: 460,
  honk: 640,
  swipe: 560,
  chatter: 680,
  brace: 620,
  hurt: 420,
  hiss: 620,
  buzz: 480,
  bow: 760,
  shake: 720,
  lick: 700,
};

const timers = new WeakMap<HTMLElement, number>();

function reduced(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function soundFor(pose: string, kind: CritterKind): AnimalSound | null {
  switch (pose) {
    case 'bark':
      return 'bark';
    case 'howl':
      return 'howl';
    case 'honk':
    case 'peck':
      return 'honk';
    case 'hiss':
      return 'hiss';
    case 'hairball':
      return 'spit';
    case 'chatter':
      return 'chatter';
    case 'buzz':
      return 'buzz';
    case 'bite':
      return kind === 'coyote' ? 'growl' : 'bark';
    case 'scratch':
    case 'swipe':
    case 'pounce':
      return kind === 'cat' ? 'hiss' : 'snap';
    default:
      return null;
  }
}

function muzzlePoint(critter: HTMLElement): { x: number; y: number } | null {
  const mouth = critter.querySelector('.muzzle');
  if (!mouth) return null;
  const rect = mouth.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0 && rect.left === 0 && rect.top === 0) return null;
  return { x: rect.left, y: rect.top };
}

function targetPoint(target: HTMLElement | null): { x: number; y: number } | null {
  if (!target) return null;
  const rect = target.getBoundingClientRect();
  if (rect.width < 2) return null;
  return { x: rect.left + rect.width * 0.55, y: rect.top + rect.height * 0.38 };
}

function facing(critter: HTMLElement): number {
  return critter.classList.contains('face-flip') ? -1 : 1;
}

function spawn(el: HTMLElement, life: number): void {
  document.body.append(el);
  window.setTimeout(() => el.remove(), life);
}

function rings(x: number, y: number, dx: number, dy: number, kind: string): void {
  for (let i = 0; i < 4; i += 1) {
    const ring = document.createElement('div');
    ring.className = `vox vox-${kind}`;
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    ring.style.setProperty('--dx', `${dx * (0.7 + i * 0.45)}px`);
    ring.style.setProperty('--dy', `${dy * (0.65 + i * 0.4)}px`);
    ring.style.animationDelay = `${i * 0.04}s`;
    spawn(ring, 760);
  }
}

function hairball(from: { x: number; y: number }, to: { x: number; y: number }): void {
  const ball = document.createElement('div');
  ball.className = 'lob-hairball';
  ball.style.left = `${from.x}px`;
  ball.style.top = `${from.y}px`;
  ball.style.setProperty('--dx', `${to.x - from.x}px`);
  ball.style.setProperty('--dy', `${to.y - from.y}px`);
  spawn(ball, 560);
  window.setTimeout(() => {
    const splat = document.createElement('div');
    splat.className = 'lob-splat';
    splat.style.left = `${to.x}px`;
    splat.style.top = `${to.y}px`;
    spawn(splat, 380);
  }, 460);
}

function slash(at: { x: number; y: number }): void {
  const cut = document.createElement('div');
  cut.className = 'claw-flash';
  cut.style.left = `${at.x}px`;
  cut.style.top = `${at.y}px`;
  cut.style.transform = `rotate(${Math.round(Math.random() * 34 - 12)}deg)`;
  cut.innerHTML = `<svg viewBox="0 0 64 52" width="64" height="52" aria-hidden="true">
    <path d="M8 6 L28 46" />
    <path d="M24 4 L40 46" />
    <path d="M42 8 L52 44" />
  </svg>`;
  spawn(cut, 480);
  const spark = document.createElement('div');
  spark.className = 'hit-spark';
  spark.style.left = `${at.x}px`;
  spark.style.top = `${at.y}px`;
  spawn(spark, 360);
}

function effects(critter: HTMLElement, pose: string, target: HTMLElement | null): void {
  const from = muzzlePoint(critter);
  const to = targetPoint(target);
  const dir = facing(critter);
  if (!from) return;
  if (pose === 'hairball') {
    const land = to ?? { x: from.x + dir * 140, y: from.y + 36 };
    window.setTimeout(() => hairball(from, land), 480);
    return;
  }
  if (pose === 'bark') {
    rings(from.x, from.y, dir * 48, -10, 'bark');
    window.setTimeout(() => rings(from.x, from.y, dir * 58, -6, 'bark'), 160);
    window.setTimeout(() => rings(from.x, from.y, dir * 40, -14, 'bark'), 320);
    return;
  }
  if (pose === 'howl') {
    rings(from.x, from.y, dir * 10, -28, 'howl');
    return;
  }
  if (pose === 'honk' || pose === 'peck') {
    rings(from.x, from.y, dir * 28, -4, 'honk');
    return;
  }
  if (pose === 'hiss') {
    rings(from.x, from.y, dir * 22, 2, 'hiss');
    return;
  }
  if (pose === 'scratch' || pose === 'swipe' || pose === 'pounce' || pose === 'bite' || pose === 'buzz') {
    const delay = pose === 'pounce' ? 340 : pose === 'bite' ? 240 : 180;
    const land = to ?? { x: from.x + dir * 90, y: from.y + 10 };
    window.setTimeout(() => slash(land), delay);
  }
}

/** Play a one-shot body pose, plus the bark, hairball, or slash that goes with it. */
export function playCritterPose(
  fighter: HTMLElement,
  pose: string,
  opts: { kind: CritterKind; target?: HTMLElement | null; delay?: number },
): void {
  const critter = fighter.querySelector<HTMLElement>('.critter');
  if (!critter || reduced()) return;
  const delay = opts.delay ?? 0;
  if (pose === 'faint') {
    critter.classList.add('pose-faint');
    return;
  }
  const sound = soundFor(pose, opts.kind);
  if (sound) playAnimalSound(sound, delay / 1000);
  window.setTimeout(() => {
    const prev = timers.get(critter);
    if (prev) window.clearTimeout(prev);
    for (const cls of [...critter.classList]) {
      if (cls.startsWith('pose-') && cls !== 'pose-faint') critter.classList.remove(cls);
    }
    void critter.offsetWidth;
    critter.classList.add(`pose-${pose}`);
    timers.set(
      critter,
      window.setTimeout(() => critter.classList.remove(`pose-${pose}`), POSE_MS[pose] ?? 640),
    );
    effects(critter, pose, opts.target ?? null);
  }, delay);
}
