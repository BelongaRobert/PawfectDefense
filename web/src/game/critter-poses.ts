import type { CharacterId } from './characters';
import { CARDS } from './cards';

export type CritterKind = 'dog' | 'cat' | 'raccoon' | 'goose' | 'coyote' | 'bugs';

export interface CritterSpec {
  kind: CritterKind;
  look: string;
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
  flutter: 'scratch',
  ferret_bite: 'scratch',
};

/** Pose + card type for a "Play Bark." / "Play Bark+." log line. */
export function playMotion(
  character: CharacterId,
  text: string,
): { pose: string; type: 'attack' | 'skill' | 'power' | 'curse' } | null {
  if (!text.startsWith('Play ')) return null;
  const raw = text.slice(5).replace(/\.$/, '').replace(/\+$/, '').trim();
  const def = CARDS.find((card) => card.name === raw || card.id === raw.toLowerCase().replace(/\s+/g, '_'));
  if (!def) return null;
  const table = character === 'cat' ? CAT_POSE : DOG_POSE;
  let pose = table[def.id];
  if (!pose) {
    if (def.type === 'attack') pose = character === 'cat' ? 'scratch' : 'bite';
    else if (def.type === 'power') pose = character === 'cat' ? 'hiss' : 'howl';
    else pose = 'brace';
  }
  return { pose, type: def.type };
}

/** Pose for a "Play Bark." / "Play Bark+." log line. */
export function poseForPlay(character: CharacterId, text: string): string | null {
  return playMotion(character, text)?.pose ?? null;
}

/** Attacks replay once per damage hit (Flutter x3, doubled Bark, etc.). */
export function poseRepeatsPerHit(type: 'attack' | 'skill' | 'power' | 'curse'): boolean {
  return type === 'attack';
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
