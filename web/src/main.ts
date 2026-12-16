import './style.css';
import './puppets.css';
import fieldUrl from './assets/combat/field.webp';
import vanUrl from './assets/combat/van.webp';
import truckUrl from './assets/combat/truck.webp';
import wardenUrl from './assets/combat/warden.webp';
import officerUrl from './assets/combat/officer.webp';
import poundUrl from './assets/combat/pound.webp';
import captainUrl from './assets/combat/captain.webp';
import { initNativeShell } from './native';
import { playCritterPose } from './critter-fx';
import { cardName, cardText, getCard } from './game/cards';
import { CHARACTERS, getCharacter, type CharacterId } from './game/characters';
import {
  attackPose,
  callPose,
  critterForEnemy,
  critterForHero,
  critterHtml,
  playMotion,
  poseRepeatsPerHit,
  revealCritters,
  type CritterKind,
} from './game/critters';
import { intentView } from './game/combat';
import { getEncounter, getEnemy } from './game/encounters';
import {
  abandonRun,
  aimEnemy,
  bootToTitle,
  buyShopCard,
  buyShopPotion,
  buyShopRelic,
  canUpgrade,
  cancelPicker,
  cardEnergy,
  cardPlayable,
  cancelOfferPick,
  chooseBossRelic,
  chooseEvent,
  chooseNode,
  chooseOffer,
  confirmOfferCard,
  confirmOfferDeck,
  confirmRemove,
  confirmUpgrade,
  continueRun,
  copyRestoreCode,
  createShelterAccount,
  deviceUsernames,
  drinkPotion,
  eventPresentation,
  exhaustChoice,
  finishTurn,
  getAccountNotice,
  getProfile,
  getSaveFlash,
  getSignedInUsername,
  getState,
  hasBackupPassword,
  isLoggedIn,
  leaveReward,
  leaveShop,
  loginShelterAccount,
  logoutShelterAccount,
  nudgeLoginToSave,
  openUpgradePicker,
  playHandCard,
  POTIONS,
  restHeal,
  restoreShelterAccount,
  shopRemove,
  skipRewardCard,
  startRun,
  subscribe,
  takeRewardCard,
  unlockShelterBackup,
  updatePlayerName,
} from './game/game';
import { UNLOCKS, xpToNextLevel } from './game/progression';
import { offerCardOptions, offerDeckMode } from './game/offers';
import { getRelic } from './game/relics';
import { continueSummary, hasContinue } from './game/save';
import type { CardInstance, CombatState, MapNode, RunState } from './game/types';

void initNativeShell();

const app = document.querySelector<HTMLDivElement>('#app')!;

/** Pile and shop-remove sheets are UI-only. They are not part of the save. */
let sheet: { title: string; cards: CardInstance[]; pick: 'shop-remove' | null } | null = null;
/** Map peek on the act offer. UI-only, so leaving the offer clears it. */
let offerPeek = false;
/** Lead chosen on the title screen. The run stores its own copy once Play is pressed. */
let cast: CharacterId = 'lead';

const ENEMY_ART: Record<string, string> = {
  van: vanUrl,
  van2: vanUrl,
  pound_van: vanUrl,
  warden: wardenUrl,
  officer: officerUrl,
  officer_b: officerUrl,
  rookie: officerUrl,
  captain: captainUrl,
  truck: truckUrl,
  pound: poundUrl,
};

/**
 * Painted looking right. Foes stand on the right of the yard, so this art is
 * mirrored and they look back at the player. Everything else already looks left.
 */
const MIRROR_ENEMY = new Set(['captain']);

interface CombatSnap {
  turn: number;
  playerHp: number;
  playerBlock: number;
  energy: number;
  hand: string[];
  logTop: string;
  enemies: Record<string, { hp: number; block: number }>;
}

/** Previous combat frame, so a re-render can shake the fighter that just got hit. */
let lastSnap: CombatSnap | null = null;

bootToTitle();
subscribe(() => {
  sheet = null;
  render();
});
app.addEventListener('click', onClick);
render();

function onClick(event: MouseEvent): void {
  const el = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-act]');
  if (!el || !app.contains(el)) return;
  const act = el.dataset.act || '';
  const id = el.dataset.id || '';
  const index = Number(el.dataset.index ?? '-1');
  if (act === 'close-sheet') {
    sheet = null;
    render();
    return;
  }
  if (act === 'show-deck') {
    const s = getState();
    sheet = { title: `Deck · ${s.deck.length}`, cards: s.deck, pick: null };
    render();
    return;
  }
  if (act === 'show-pile') {
    const combat = getState().combat;
    if (!combat) return;
    const pile = el.dataset.pile;
    if (pile === 'draw') sheet = { title: `Draw · ${combat.draw.length}`, cards: [...combat.draw].reverse(), pick: null };
    if (pile === 'discard') sheet = { title: `Discard · ${combat.discard.length}`, cards: combat.discard, pick: null };
    if (pile === 'exhaust') sheet = { title: `Exhaust · ${combat.exhaustPile.length}`, cards: combat.exhaustPile, pick: null };
    render();
    return;
  }
  if (act === 'shop-remove-open') {
    sheet = { title: 'Remove a card', cards: getState().deck, pick: 'shop-remove' };
    render();
    return;
  }
  if (act === 'peek-map') {
    offerPeek = true;
    render();
    return;
  }
  if (act === 'peek-back') {
    offerPeek = false;
    render();
    return;
  }
  if (act === 'take-offer') chooseOffer(id);
  else if (act === 'offer-card') confirmOfferCard(id);
  else if (act === 'offer-deck') confirmOfferDeck(id);
  else if (act === 'offer-back') cancelOfferPick();
  else if (act === 'node') chooseNode(id);
  else if (act === 'play') playHandCard(id);
  else if (act === 'enemy') aimEnemy(id);
  else if (act === 'exhaust') exhaustChoice(id);
  else if (act === 'end-turn') finishTurn();
  else if (act === 'potion') drinkPotion();
  else if (act === 'take-card') takeRewardCard(id);
  else if (act === 'skip-reward') skipRewardCard();
  else if (act === 'leave-reward') leaveReward();
  else if (act === 'boss-relic') chooseBossRelic(id);
  else if (act === 'rest-heal') restHeal();
  else if (act === 'rest-upgrade') openUpgradePicker();
  else if (act === 'upgrade') confirmUpgrade(id);
  else if (act === 'remove') confirmRemove(id);
  else if (act === 'cancel-picker') cancelPicker();
  else if (act === 'buy-card') buyShopCard(index);
  else if (act === 'buy-relic') buyShopRelic(index);
  else if (act === 'buy-potion') buyShopPotion();
  else if (act === 'shop-remove') shopRemove(id);
  else if (act === 'leave-shop') leaveShop();
  else if (act === 'event-choice') chooseEvent(id);
  else if (act === 'menu') {
    const guest = !isLoggedIn();
    const msg = guest ? 'Leave this guest run? It will be lost.' : 'Return to the menu? This run stays saved.';
    if (confirm(msg)) bootToTitle();
  } else if (act === 'cast') {
    if (id === 'cat' || id === 'lead') cast = id;
    render();
    return;
  } else if (act === 'again') startRun(getState().character || 'lead');
  else if (act === 'to-title') bootToTitle();
  else if (act === 'login-hint') nudgeLoginToSave();
}

function clearEntrance(): void {
  window.setTimeout(() => {
    app.querySelectorAll('.fx-enter').forEach((el) => el.classList.remove('fx-enter'));
  }, 560);
}

function render(): void {
  const s = getState();
  if (sheet?.pick === 'shop-remove' && s.phase !== 'shop') sheet = null;
  if (sheet && !sheet.pick && s.phase !== 'combat' && !sheet.title.startsWith('Deck')) sheet = null;

  if (s.phase === 'title') {
    app.innerHTML = renderTitle();
    revealCritters(app);
    bindTitle();
    return;
  }
  if (s.phase === 'victory' || s.phase === 'ended') {
    lastSnap = null;
    app.innerHTML = renderEnded(s);
    return;
  }

  if (s.phase !== 'offer') offerPeek = false;
  if (s.phase !== 'combat') lastSnap = null;
  if (
    s.phase === 'combat' &&
    s.combat &&
    !sheet &&
    !app.querySelector('.sheet-back') &&
    app.querySelector('.combat[data-live]')
  ) {
    syncHud(s);
    syncCombat(s.combat);
    return;
  }

  app.innerHTML = `
    <div class="run">
      ${renderHud(s)}
      ${renderPhase(s)}
      ${renderSheet()}
    </div>
  `;
  if (s.phase === 'combat' && s.combat) {
    lastSnap = takeSnap(s.combat);
    clearEntrance();
  }
  revealCritters(app);
  if (s.phase === 'map' || (s.phase === 'offer' && offerPeek)) {
    const open = app.querySelector<HTMLElement>('.map-node.is-open');
    open?.scrollIntoView({ block: 'center', behavior: 'auto' });
  }
}

function renderTitle(): string {
  const profile = getProfile();
  const signedIn = isLoggedIn();
  const cont = signedIn ? continueSummary() : null;
  const stats = profile.stats;
  const xp = xpToNextLevel(profile.xp || 0);
  const pct = Math.min(100, Math.round((xp.into / xp.need) * 100));
  const nextUnlock = UNLOCKS.find((u) => !(profile.unlocks || []).includes(u.id));
  const owned = UNLOCKS.filter((u) => (profile.unlocks || []).includes(u.id));
  const user = getSignedInUsername();
  const notice = getAccountNotice();
  const onDevice = deviceUsernames();

  return `
    <section class="title-screen shell">
      <div class="title-hero">
        <h1>Pawfect Shelter</h1>
        <button class="info-btn" id="info-toggle" type="button" aria-expanded="false" aria-controls="info-bubble" title="How to play">i</button>
      </div>
      <div class="info-bubble" id="info-bubble" hidden>
        <p>Three acts. Each one starts at 75% HP or higher, then one offer: good, bad, or amazing.</p>
        <p>Spend energy on Attacks, Skills, and Powers. Block lasts through the enemy turn.</p>
        <p>Pack Lead drafts Strength, Block, or Vulnerable. Barn Cat stacks Poison with smaller hits.</p>
        <p>Guest play is temporary. Log in to keep XP and Continue.</p>
      </div>

      ${
        signedIn
          ? `<div class="profile-card compact">
              <div class="profile-card-title">Lv ${profile.level || 1} · @${escapeHtml(user || '')}</div>
              <div class="xp-bar" aria-label="Shelter XP"><span style="width:${pct}%"></span></div>
              <div class="profile-stats">
                <span>${stats.seasonsWon} wins</span>
                <span>Best act ${stats.bestAct || 0}</span>
                <span>${stats.elitesDefeated} elites</span>
                ${nextUnlock ? `<span>Next: Lv ${nextUnlock.level} ${nextUnlock.emoji}</span>` : ''}
              </div>
              ${
                owned.length
                  ? `<div class="unlock-row">${owned.map((u) => `<span class="tag good">${u.emoji} ${escapeHtml(u.name)}</span>`).join('')}</div>`
                  : ''
              }
            </div>`
          : ''
      }

      ${
        cont
          ? `<div class="continue-card">
              <div class="continue-line">Act ${cont.act} · ${cont.hp} HP · ${cont.gold} gold</div>
              <div class="row-actions" style="margin-top:.55rem">
                <button class="btn" id="continue">Continue</button>
                <button class="btn secondary" id="abandon">Quit save</button>
              </div>
            </div>`
          : ''
      }

      ${renderRewardBlock()}

      <div class="cast" role="radiogroup" aria-label="Choose a lead">
        ${(['lead', 'cat'] as const)
          .map((id) => {
            const hero = CHARACTERS[id];
            const on = cast === id;
            return `<button class="cast-card ${on ? 'is-on' : ''}" type="button" data-act="cast" data-id="${id}" aria-pressed="${on}">
              <div class="cast-puppet">${critterHtml(critterForHero(id))}</div>
              <strong>${escapeHtml(hero.name)}</strong>
              <span>${hero.maxHp} HP</span>
              <span>${escapeHtml(hero.blurb)}</span>
            </button>`;
          })
          .join('')}
      </div>

      <div class="row-actions play-row">
        <button class="btn play-btn" id="start">${cont ? 'New run' : 'Play'}</button>
      </div>

      <details class="account-drawer" ${notice ? 'open' : ''}>
        <summary>${signedIn ? `Account · @${escapeHtml(user || '')}` : 'Log in to save'}</summary>
        ${notice ? `<div class="account-notice">${escapeHtml(notice)}</div>` : ''}
        ${
          signedIn
            ? `<label class="profile-field">
                 <span>Name</span>
                 <input id="player-name" type="text" maxlength="24" placeholder="Manager"
                   value="${escapeHtml(profile.name)}" autocomplete="nickname" />
               </label>
               <div class="row-actions" style="margin-top:.55rem">
                 <button class="btn small secondary" id="logout" type="button">Log out</button>
               </div>
               <details class="restore-fold">
                 <summary>Backup for another phone</summary>
                 ${
                   hasBackupPassword()
                     ? ''
                     : `<label class="profile-field">
                          <span>Password</span>
                          <input id="unlock-pass" type="password" autocomplete="current-password" />
                        </label>
                        <div class="row-actions" style="margin-top:.45rem">
                          <button class="btn small secondary" id="unlock-backup" type="button">Unlock</button>
                        </div>`
                 }
                 <div class="row-actions" style="margin-top:.45rem">
                   <button class="btn small" id="copy-restore" type="button">Copy backup</button>
                 </div>
                 <input id="restore-out" class="restore-line" type="text" readonly hidden />
               </details>`
            : `<p class="account-hint">Username + password. No email.</p>
               <label class="profile-field">
                 <span>Username</span>
                 <input id="acct-user" type="text" maxlength="20" autocomplete="username" />
               </label>
               <label class="profile-field">
                 <span>Password</span>
                 <input id="acct-pass" type="password" autocomplete="new-password" />
               </label>
               <div class="row-actions" style="margin-top:.55rem">
                 <button class="btn small" id="acct-create" type="button">Create account</button>
                 <button class="btn small secondary" id="acct-login" type="button">Log in</button>
               </div>
               ${onDevice.length ? `<div class="profile-stats" style="margin-top:.5rem">${onDevice.map((n) => `<span>@${escapeHtml(n)}</span>`).join('')}</div>` : ''}
               <details class="restore-fold">
                 <summary>Have a backup?</summary>
                 <label class="profile-field">
                   <span>Paste backup</span>
                   <input id="restore-in" class="restore-line" type="text" placeholder="PFS1...." autocomplete="off" />
                 </label>
                 <label class="profile-field">
                   <span>Password</span>
                   <input id="restore-pass" type="password" autocomplete="current-password" />
                 </label>
                 <div class="row-actions" style="margin-top:.45rem">
                   <button class="btn small secondary" id="acct-restore" type="button">Restore</button>
                 </div>
               </details>
               <input id="player-name" type="hidden" value="${escapeHtml(profile.name)}" />`
        }
      </details>
    </section>
  `;
}

function bindTitle(): void {
  const infoBtn = document.getElementById('info-toggle');
  const bubble = document.getElementById('info-bubble');
  infoBtn?.addEventListener('click', () => {
    if (!bubble || !infoBtn) return;
    const open = bubble.hasAttribute('hidden');
    if (open) bubble.removeAttribute('hidden');
    else bubble.setAttribute('hidden', '');
    infoBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  const nameInput = document.getElementById('player-name') as HTMLInputElement | null;
  nameInput?.addEventListener('change', () => updatePlayerName(nameInput.value));
  nameInput?.addEventListener('blur', () => updatePlayerName(nameInput.value));
  document.getElementById('start')?.addEventListener('click', () => {
    if (nameInput && nameInput.type !== 'hidden') updatePlayerName(nameInput.value);
    if (hasContinue() && !confirm('Start a new run? This replaces your save.')) return;
    startRun(cast);
  });
  document.getElementById('continue')?.addEventListener('click', () => continueRun());
  document.getElementById('abandon')?.addEventListener('click', () => {
    if (confirm('Quit this save?')) abandonRun();
  });

  const userEl = document.getElementById('acct-user') as HTMLInputElement | null;
  const passEl = document.getElementById('acct-pass') as HTMLInputElement | null;
  document.getElementById('acct-create')?.addEventListener('click', () => {
    if (nameInput && nameInput.type !== 'hidden') updatePlayerName(nameInput.value);
    void createShelterAccount(userEl?.value || '', passEl?.value || '');
  });
  document.getElementById('acct-login')?.addEventListener('click', () => {
    void loginShelterAccount(userEl?.value || '', passEl?.value || '');
  });
  document.getElementById('logout')?.addEventListener('click', () => logoutShelterAccount());
  document.getElementById('unlock-backup')?.addEventListener('click', () => {
    const pass = (document.getElementById('unlock-pass') as HTMLInputElement | null)?.value || '';
    void unlockShelterBackup(pass);
  });
  document.getElementById('copy-restore')?.addEventListener('click', async () => {
    const code = copyRestoreCode();
    const box = document.getElementById('restore-out') as HTMLInputElement | null;
    if (!code || !box) return;
    box.hidden = false;
    box.value = code;
    box.focus();
    box.select();
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      /* the field stays selected */
    }
  });
  document.getElementById('acct-restore')?.addEventListener('click', () => {
    const code = (document.getElementById('restore-in') as HTMLInputElement | null)?.value || '';
    const pass = (document.getElementById('restore-pass') as HTMLInputElement | null)?.value || '';
    void restoreShelterAccount(code, pass);
  });
}

function renderRewardBlock(): string {
  const reward = getProfile().lastReward;
  if (!reward) return '';
  return `
    <div class="reward-card">
      <div class="reward-title">+${reward.xp} Shelter XP</div>
      <div class="profile-stats">
        ${reward.parts.map((p) => `<span>${escapeHtml(p.label)} +${p.amount}</span>`).join('')}
      </div>
      ${
        reward.newUnlocks.length
          ? `<div class="unlock-row">${reward.newUnlocks
              .map((u) => `<span class="tag good">${u.emoji} Unlocked ${escapeHtml(u.name)}</span>`)
              .join('')}</div>`
          : ''
      }
    </div>
  `;
}

function renderEnded(s: RunState): string {
  const profile = getProfile();
  const title = s.phase === 'victory' ? 'The kennel holds' : s.won ? 'Nice run.' : 'Run over.';
  return `
    <section class="ended shell ${s.phase === 'victory' ? 'victory-screen' : ''}">
      <h1>${title}</h1>
      <p>${escapeHtml(s.endReason ?? '')}</p>
      <p>Act ${s.act} · ${s.fightsWon} fights · ${s.elitesWon} elites · ${s.floors} rooms</p>
      ${renderRewardBlock()}
      <p class="ended-profile">Lv ${profile.level} · ${profile.xp} XP</p>
      <div class="row-actions">
        <button class="btn" data-act="again" type="button">Play again</button>
        <button class="btn secondary" data-act="to-title" type="button">Menu</button>
      </div>
    </section>
  `;
}

function renderHud(s: RunState): string {
  const profile = getProfile();
  const flash = getSaveFlash();
  const potion = s.potion ? POTIONS[s.potion] : null;
  const relics = s.relics
    .map((id) => {
      const relic = getRelic(id);
      return relic ? `<span class="relic-pip" title="${escapeHtml(relic.name)}: ${escapeHtml(relic.description)}">${relic.emoji}</span>` : '';
    })
    .join('');
  return `
    <header class="run-hud">
      <div class="brand-lockup">
        <div class="eyebrow">Act ${s.act}${profile.name ? ` · ${escapeHtml(profile.name)}` : ''}</div>
        <h1>Pawfect Shelter</h1>
        ${flash ? `<div class="save-flash">${escapeHtml(flash)}</div>` : ''}
      </div>
      <div class="meters">
        <div class="meter">❤️ ${s.hp}/${s.maxHp}</div>
        <div class="meter">🪙 ${s.gold}</div>
        <div class="meter" title="${potion ? escapeHtml(potion.text) : 'Empty potion slot'}">${potion ? `${potion.emoji} ${escapeHtml(potion.name)}` : '🧪 —'}</div>
        <button class="meter meter-btn" type="button" data-act="show-deck">Deck ${s.deck.length}</button>
        ${
          isLoggedIn()
            ? ''
            : '<button class="meter meter-btn" type="button" data-act="login-hint">Log in</button>'
        }
        <button class="meter meter-btn" type="button" data-act="menu">Menu</button>
      </div>
      <div class="relic-row">${relics}</div>
    </header>
  `;
}

function renderPhase(s: RunState): string {
  if (s.phase === 'offer') return offerPeek ? renderMap(s, true) : renderOffer(s);
  if (s.phase === 'map') return renderMap(s);
  if (s.phase === 'combat' && s.combat) return renderCombat(s.combat);
  if (s.phase === 'reward' && s.reward) return renderReward(s);
  if (s.phase === 'rest') return renderRest(s);
  if (s.phase === 'shop' && s.shop) return renderShop(s);
  if (s.phase === 'event') return renderEvent(s);
  if (s.phase === 'relic') return renderBossRelic(s);
  return '';
}

const NODE_FACE: Record<MapNode['kind'], { mark: string; label: string }> = {
  combat: { mark: 'Fight', label: 'Fight' },
  elite: { mark: 'Elite', label: 'Elite' },
  rest: { mark: 'Rest', label: 'Rest' },
  shop: { mark: 'Shop', label: 'Shop' },
  event: { mark: '?', label: '?' },
  boss: { mark: 'Boss', label: 'Boss' },
};

function nodeTitle(node: MapNode): string {
  if (node.kind === 'boss' && node.encounterId) {
    const encounter = getEncounter(node.encounterId);
    return encounter.enemies.map((e) => e.name ?? getEnemy(e.defId).name).join(' & ');
  }
  return NODE_FACE[node.kind].label;
}

function renderOffer(s: RunState): string {
  const offers = s.offers ?? [];
  const picked = offers.find((offer) => offer.id === s.offerPick);
  const floor = Math.ceil(s.maxHp * 0.75);
  let body = '';
  if (picked) {
    const options = offerCardOptions(picked.effect);
    const deckMode = offerDeckMode(picked.effect);
    if (options) {
      body = `<div class="card-row">${options.map((id) => previewCard(id, { act: 'offer-card', id, extra: '<span class="pcard-price">Take</span>' })).join('')}</div>`;
    } else if (deckMode) {
      const cards = s.deck.filter((card) => (deckMode === 'upgrade' ? canUpgrade(card) : true));
      body = cards.length
        ? `<div class="card-row">${cards.map((card) => cardFace(card, { act: 'offer-deck', id: card.uid })).join('')}</div>`
        : '<p>No card fits this offer.</p>';
    }
    body += '<div class="row-actions"><button class="btn ghost" type="button" data-act="offer-back">Back</button></div>';
  } else {
    body = `<div class="offer-list">${offers
      .map(
        (offer) => `
          <button class="offer-card tier-${offer.tier}" type="button" data-act="take-offer" data-id="${escapeHtml(offer.id)}">
            <span class="offer-tier">${offer.tier}</span>
            <strong>${escapeHtml(offer.title)}</strong>
            <span>${escapeHtml(offer.detail)}</span>
          </button>`,
      )
      .join('')}</div>
      <div class="row-actions"><button class="btn secondary" type="button" data-act="peek-map">Look at the map</button></div>`;
  }
  return `
    <section class="panel offer-panel">
      <header>
        <div>
          <h2>The Offer</h2>
          <p>Act ${s.act} starts here. Take one deal, then pick a path.</p>
        </div>
      </header>
      <p class="offer-heal">Healed to at least ${floor}/${s.maxHp}. You are at <strong>${s.hp}/${s.maxHp}</strong>.</p>
      ${picked ? `<p class="card-note">${escapeHtml(picked.detail)}</p>` : ''}
      ${body}
      ${renderLog(s.log)}
    </section>
  `;
}

function renderMap(s: RunState, locked = false): string {
  const lines: string[] = [];
  for (const node of s.map.nodes) {
    for (const nextId of node.next) {
      const next = s.map.nodes.find((n) => n.id === nextId);
      if (!next) continue;
      const x1 = ((node.col + 0.5) / 3) * 300;
      const y1 = ((7 - node.row + 0.5) / 8) * 800;
      const x2 = ((next.col + 0.5) / 3) * 300;
      const y2 = ((7 - next.row + 0.5) / 8) * 800;
      lines.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`);
    }
  }
  const rows: string[] = [];
  for (let row = 7; row >= 0; row--) {
    const slots = [0, 1, 2].map((col) => {
      const node = s.map.nodes.find((n) => n.row === row && n.col === col);
      return node ? mapNode(s, node, locked) : '<div class="map-slot"></div>';
    });
    rows.push(`<div class="map-row">${slots.join('')}</div>`);
  }
  return `
    <section class="map-board panel" aria-label="Act ${s.act} map">
      <header>
        <div>
          <h2>Act ${s.act}</h2>
          <p>${locked ? 'Look first. The deal is still waiting.' : 'Pick an open room. The boss waits at the top.'}</p>
        </div>
      </header>
      ${locked ? '<div class="row-actions"><button class="btn" type="button" data-act="peek-back">Back to the offers</button></div>' : ''}
      <div class="map-grid">
        <svg class="map-lines" viewBox="0 0 300 800" preserveAspectRatio="none" aria-hidden="true">${lines.join('')}</svg>
        <div class="map-rows">${rows.join('')}</div>
      </div>
      ${renderLog(s.log)}
    </section>
  `;
}

function mapNode(s: RunState, node: MapNode, locked = false): string {
  const open = !locked && s.reachable.includes(node.id);
  const done = s.cleared.includes(node.id);
  const face = NODE_FACE[node.kind];
  const cls = ['map-node', `kind-${node.kind}`, open ? 'is-open' : '', done ? 'is-done' : '', !open && !done ? 'is-locked' : '']
    .filter(Boolean)
    .join(' ');
  const label = node.kind === 'boss' ? nodeTitle(node) : face.label;
  return `
    <button class="${cls}" type="button" data-act="node" data-id="${escapeHtml(node.id)}" ${open ? '' : 'disabled'} title="${escapeHtml(label)}">
      <span class="map-mark">${escapeHtml(face.mark)}</span>
    </button>
  `;
}

function enemyArt(defId: string): string {
  return ENEMY_ART[defId] ?? vanUrl;
}

function takeSnap(combat: CombatState): CombatSnap {
  const enemies: CombatSnap['enemies'] = {};
  for (const enemy of combat.enemies) enemies[enemy.uid] = { hp: enemy.hp, block: enemy.block };
  return {
    turn: combat.turn,
    playerHp: combat.player.hp,
    playerBlock: combat.player.block,
    energy: combat.player.energy,
    hand: combat.hand.map((card) => card.uid),
    logTop: combat.log[0]?.text ?? '',
    enemies,
  };
}

function freshLines(log: { text: string }[], top: string): { text: string }[] {
  const out: { text: string }[] = [];
  for (const line of log) {
    if (line.text === top) break;
    out.push(line);
  }
  return out;
}

function nameStarts(text: string, names: string[], suffix: string): string | null {
  const ordered = [...names].sort((a, b) => b.length - a.length);
  for (const name of ordered) {
    if (text.startsWith(`${name}${suffix}`)) return name;
  }
  return null;
}

function motionOk(): boolean {
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function kick(el: HTMLElement, cls: string, late = false): void {
  if (!motionOk()) return;
  el.classList.remove(cls, 'fx-late');
  void el.offsetWidth;
  if (late) el.classList.add('fx-late');
  el.classList.add(cls);
  window.setTimeout(() => el.classList.remove(cls, 'fx-late'), late ? 1200 : 720);
}

function floatNum(el: HTMLElement, text: string, kind: 'hurt' | 'block', late = false, delay = 0): void {
  const spawn = (): void => {
    const span = document.createElement('span');
    span.className = `dmg-float ${kind}${late ? ' fx-late' : ''}`;
    span.textContent = text;
    el.appendChild(span);
    window.setTimeout(() => span.remove(), late ? 1200 : 900);
  };
  if (delay > 0) window.setTimeout(spawn, delay);
  else spawn();
}

function cardKind(el: HTMLElement): 'attack' | 'skill' | 'power' {
  if (el.classList.contains('t-attack')) return 'attack';
  if (el.classList.contains('t-power')) return 'power';
  return 'skill';
}

function flightDestination(
  kind: 'attack' | 'skill' | 'power',
  root: Element,
  combat: CombatState,
  fresh: { text: string }[],
): HTMLElement | null {
  const names = combat.enemies.map((enemy) => enemy.name);
  const struck = fresh
    .map((line) => nameStarts(line.text, names, ' takes '))
    .filter((name): name is string => !!name);
  const aim = (fighter: HTMLElement | null): HTMLElement | null =>
    fighter?.querySelector<HTMLElement>('.sprite') ?? fighter;
  const byName = (name: string): HTMLElement | null => {
    const enemy = combat.enemies.find((entry) => entry.name === name);
    if (!enemy) return null;
    return aim(root.querySelector<HTMLElement>(`[data-act="enemy"][data-id="${CSS.escape(enemy.uid)}"]`));
  };
  if (kind === 'power') return root.querySelector('.field');
  if (kind === 'attack' || struck.length > 0) {
    if (struck.length === 1) return byName(struck[0]!) ?? root.querySelector('.foes');
    if (struck.length > 1) return root.querySelector('.foes');
    const living = combat.enemies.find((enemy) => enemy.hp > 0);
    if (living) {
      return aim(root.querySelector<HTMLElement>(`[data-id="${CSS.escape(living.uid)}"]`));
    }
    return root.querySelector('.foes');
  }
  return aim(root.querySelector<HTMLElement>('[data-who="you"]'));
}

/** A copy of the card travels to its target. The hand copy fades in place. */
function launchCard(source: HTMLElement, dest: HTMLElement | null, kind: 'attack' | 'skill' | 'power' | 'exhaust'): void {
  if (!dest) return;
  const from = source.getBoundingClientRect();
  const to = dest.getBoundingClientRect();
  if (from.width < 2 || to.width < 2) return;
  const ghost = source.cloneNode(true) as HTMLElement;
  ghost.removeAttribute('data-act');
  ghost.classList.remove('fx-played', 'is-selected', 'is-disabled');
  ghost.classList.add('pcard-flight', `flight-${kind}`);
  ghost.setAttribute('aria-hidden', 'true');
  ghost.style.left = `${from.left}px`;
  ghost.style.top = `${from.top}px`;
  ghost.style.width = `${from.width}px`;
  ghost.style.height = `${from.height}px`;
  const yBias = kind === 'power' ? 0.28 : kind === 'attack' ? 0.36 : 0.4;
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height * yBias - (from.top + from.height / 2);
  ghost.style.setProperty('--dx', `${Math.round(dx)}px`);
  ghost.style.setProperty('--dy', `${Math.round(dy)}px`);
  const flash = document.createElement('div');
  flash.className = `impact-flash impact-${kind}`;
  flash.style.left = `${to.left + to.width / 2}px`;
  flash.style.top = `${to.top + to.height * yBias}px`;
  document.body.append(ghost, flash);
  window.setTimeout(() => {
    ghost.remove();
    flash.remove();
  }, 720);
}

function promptText(combat: CombatState): string {
  const pending = combat.pending;
  if (pending?.type === 'target') return 'Choose an enemy. Tap the card again to cancel.';
  if (pending?.type === 'potion') return 'Choose an enemy for the potion.';
  if (pending?.type === 'exhaust') return 'Exhaust a card from your hand.';
  if (combat.doubleNextAttack) return 'Your next Attack plays twice.';
  return '';
}

function intentHtml(intent: ReturnType<typeof intentView>): string {
  return `<div class="intent-bubble intent-${intent.tone} intent-${intent.kind}" data-intent="${escapeHtml(intent.label)} ${escapeHtml(intent.value)}" title="${escapeHtml(intent.label)} ${escapeHtml(intent.value)}" aria-label="${escapeHtml(intent.label)} ${escapeHtml(intent.value)}"><span class="intent-icon" aria-hidden="true">${intent.icon}</span><strong>${escapeHtml(intent.value)}</strong></div>`;
}

function plateHtml(name: string, hp: number, maxHp: number, body: { block: number; strength: number; dexterity: number; weak: number; vulnerable: number; poison: number }, you = false): string {
  const pct = Math.max(0, Math.min(100, Math.round((hp / maxHp) * 100)));
  const block = body.block > 0 ? `<span class="block-orb" title="Block">${body.block}</span>` : '';
  return `
    <div class="plate">
      <div class="plate-top">
        <div class="plate-name">${escapeHtml(name)}</div>
        <div class="hpnum">${Math.max(0, hp)}/${maxHp}</div>
      </div>
      <div class="hp-row">
        ${block}
        <div class="hpbar${you ? ' you' : ''}"><span style="width:${pct}%"></span></div>
      </div>
      <div class="chips">${statusChips(body, true)}</div>
    </div>
  `;
}

function fighterEnemy(enemy: CombatState['enemies'][number], combat: CombatState, fx: string): string {
  const alive = enemy.hp > 0;
  const intent = alive ? intentView(enemy, combat.player) : null;
  const aiming = alive && (combat.pending?.type === 'target' || combat.pending?.type === 'potion');
  const shade = enemy.defId.endsWith('2') || enemy.defId === 'pound_van';
  const spec = critterForEnemy(enemy.defId);
  const portrait = spec
    ? critterHtml(spec, { face: true, shade, down: !alive })
    : `<img class="sprite${shade ? ' is-shade' : ''}${MIRROR_ENEMY.has(enemy.defId) ? ' face-flip' : ''}" src="${enemyArt(enemy.defId)}" alt="" draggable="false" />`;
  return `
    <button class="fighter ${fx} ${alive ? '' : 'is-down'} ${aiming ? 'is-aim' : ''}" type="button" data-act="enemy" data-id="${escapeHtml(enemy.uid)}" ${aiming ? '' : 'disabled'}>
      ${intent ? intentHtml(intent) : ''}
      ${portrait}
      ${plateHtml(enemy.name, enemy.hp, enemy.maxHp, enemy)}
    </button>
  `;
}

function paintPlate(
  node: HTMLElement,
  hp: number,
  maxHp: number,
  body: { block: number; strength: number; dexterity: number; weak: number; vulnerable: number; poison: number },
  name: string,
): void {
  const nameEl = node.querySelector('.plate-name');
  if (nameEl) nameEl.textContent = name;
  const hpEl = node.querySelector('.hpnum');
  if (hpEl) hpEl.textContent = `${Math.max(0, hp)}/${maxHp}`;
  const bar = node.querySelector<HTMLElement>('.hpbar > span');
  if (bar) bar.style.width = `${Math.max(0, Math.min(100, Math.round((hp / maxHp) * 100)))}%`;
  let block = node.querySelector<HTMLElement>('.block-orb');
  const row = node.querySelector('.hp-row');
  if (body.block > 0) {
    if (!block && row) {
      block = document.createElement('span');
      block.className = 'block-orb';
      block.title = 'Block';
      row.prepend(block);
    }
    if (block) block.textContent = `${body.block}`;
  } else {
    block?.remove();
  }
  const chip = node.querySelector('.chips');
  if (chip) chip.innerHTML = statusChips(body, true);
}

function paintEnemy(node: HTMLElement, enemy: CombatState['enemies'][number], combat: CombatState): void {
  const alive = enemy.hp > 0;
  const aiming = alive && (combat.pending?.type === 'target' || combat.pending?.type === 'potion');
  node.classList.toggle('is-down', !alive);
  node.classList.toggle('is-aim', aiming);
  if (aiming) node.removeAttribute('disabled');
  else node.setAttribute('disabled', '');
  paintPlate(node, enemy.hp, enemy.maxHp, enemy, enemy.name);
  const puppet = node.querySelector<HTMLElement>('.puppet');
  if (!alive) {
    node.querySelector('.intent-bubble')?.remove();
    puppet?.classList.add('pose-faint');
    puppet?.classList.remove('is-stalk', 'is-guard');
    return;
  }
  if (puppet) {
    const upcoming = intentView(enemy, combat.player);
    puppet.classList.toggle('is-stalk', upcoming.kind === 'attack');
    puppet.classList.toggle('is-guard', upcoming.kind === 'block');
  }
  const intent = intentView(enemy, combat.player);
  const key = `${intent.label} ${intent.value}`;
  let bubble = node.querySelector<HTMLElement>('.intent-bubble');
  if (!bubble) {
    bubble = document.createElement('div');
    node.prepend(bubble);
  }
  if (bubble.dataset.intent && bubble.dataset.intent !== key) kick(node, 'fx-intent');
  bubble.outerHTML = intentHtml(intent);
}

function updateCardButton(el: HTMLElement, card: CardInstance, combat: CombatState): void {
  const pending = combat.pending;
  let selected = false;
  let disabled = false;
  if (pending?.type === 'exhaust') el.dataset.act = 'exhaust';
  else if (pending?.type === 'target') {
    el.dataset.act = 'play';
    selected = pending.cardUid === card.uid;
    disabled = !selected;
  } else if (pending?.type === 'potion') {
    el.dataset.act = 'play';
    disabled = true;
  } else {
    el.dataset.act = 'play';
    disabled = !cardPlayable(combat, card);
  }
  el.classList.toggle('is-selected', selected);
  el.classList.toggle('is-disabled', disabled);
  if (disabled) el.setAttribute('disabled', '');
  else el.removeAttribute('disabled');
  const cost = el.querySelector('.pcard-cost');
  if (cost) cost.textContent = String(cardEnergy(card));
}

function syncHand(
  root: Element,
  combat: CombatState,
  prev: CombatSnap | null,
  sameTurn: boolean,
  fresh: { text: string }[],
): void {
  const hand = root.querySelector('.combat-hand');
  if (!hand) return;
  const played = fresh.some((line) => line.text.startsWith('Play '));
  const nextIds = new Set(combat.hand.map((card) => card.uid));
  for (const el of [...hand.querySelectorAll<HTMLElement>('.pcard')]) {
    const id = el.dataset.id || '';
    if (nextIds.has(id)) continue;
    if (sameTurn && motionOk() && !el.classList.contains('fx-played')) {
      const kind = cardKind(el);
      if (played) launchCard(el, flightDestination(kind, root, combat, fresh), kind);
      else launchCard(el, root.querySelector('[data-pile="exhaust"]'), 'exhaust');
      el.classList.add('fx-played');
      el.setAttribute('disabled', '');
      window.setTimeout(() => el.remove(), 280);
    } else el.remove();
  }
  const total = Math.max(1, combat.hand.length);
  combat.hand.forEach((card, index) => {
    const existing = hand.querySelector<HTMLElement>(`[data-id="${CSS.escape(card.uid)}"]`);
    if (!existing || existing.classList.contains('fx-played')) {
      const wrap = document.createElement('div');
      const exhaust = combat.pending?.type === 'exhaust';
      const selected = combat.pending?.type === 'target' && combat.pending.cardUid === card.uid;
      wrap.innerHTML = playCardFace(card, {
        act: exhaust ? 'exhaust' : 'play',
        selected,
        disabled: exhaust ? false : !selected && !cardPlayable(combat, card),
        index,
        total,
      }).trim();
      const el = wrap.firstElementChild as HTMLElement | null;
      if (!el) return;
      if (prev && motionOk()) el.classList.add('fx-draw');
      hand.appendChild(el);
    } else {
      updateCardButton(existing, card, combat);
      existing.style.setProperty('--fan-i', String(index));
      existing.style.setProperty('--fan-n', String(total));
      hand.appendChild(existing);
    }
  });
  const empty = hand.querySelector('.empty-hand');
  const still = hand.querySelector('.pcard:not(.fx-played)');
  if (!still && !empty) {
    const note = document.createElement('p');
    note.className = 'empty-hand';
    note.textContent = 'Hand empty';
    hand.appendChild(note);
  } else if (still) empty?.remove();
}

function syncChrome(root: Element, combat: CombatState): void {
  const prompt = root.querySelector<HTMLElement>('.combat-prompt');
  const text = promptText(combat);
  if (prompt) {
    prompt.textContent = text;
    prompt.hidden = !text;
  }
  const field = root.querySelector<HTMLElement>('.field');
  const targeting = combat.pending?.type === 'target' || combat.pending?.type === 'potion';
  field?.classList.toggle('is-targeting', !!targeting);
  const energy = root.querySelector('.energy');
  if (energy) energy.innerHTML = `${combat.player.energy}<span>/${combat.player.maxEnergy}</span>`;
  const potion = getState().potion;
  const potionBtn = root.querySelector<HTMLButtonElement>('[data-act="potion"]');
  if (potionBtn) {
    const meta = potion ? POTIONS[potion] : null;
    potionBtn.disabled = !meta || !!combat.pending;
    potionBtn.className = `btn small ${meta ? '' : 'secondary'}`;
    potionBtn.title = meta ? meta.text : 'No potion';
    potionBtn.textContent = meta ? `${meta.emoji} ${meta.name}` : 'No potion';
  }
  const pileMap: Array<[string, number]> = [
    ['draw', combat.draw.length],
    ['discard', combat.discard.length],
    ['exhaust', combat.exhaustPile.length],
  ];
  for (const [pile, count] of pileMap) {
    const el = root.querySelector<HTMLButtonElement>(`[data-pile="${pile}"]`);
    if (el) el.textContent = `${pile[0]!.toUpperCase()}${pile.slice(1)} ${count}`;
  }
  const end = root.querySelector<HTMLButtonElement>('[data-act="end-turn"]');
  if (end) end.disabled = !!combat.pending || combat.over;
  const log = root.querySelector('.log');
  if (log) {
    log.innerHTML = combat.log
      .slice(0, 2)
      .map((line) => `<li class="${line.tone ?? 'neutral'}">${escapeHtml(line.text)}</li>`)
      .join('');
  }
}

function syncHud(s: RunState): void {
  const meters = app.querySelectorAll('.meter');
  const potion = s.potion ? POTIONS[s.potion] : null;
  if (meters[0]) meters[0].textContent = `❤️ ${s.hp}/${s.maxHp}`;
  if (meters[1]) meters[1].textContent = `🪙 ${s.gold}`;
  if (meters[2]) meters[2].textContent = potion ? `${potion.emoji} ${potion.name}` : '🧪 —';
  const deck = app.querySelector<HTMLElement>('[data-act="show-deck"]');
  if (deck) deck.textContent = `Deck ${s.deck.length}`;
}

function syncCombat(combat: CombatState): void {
  const root = app.querySelector('.combat');
  if (!root) return;
  const prev = lastSnap;
  const fresh = prev ? freshLines(combat.log, prev.logTop) : [];
  const sameTurn = !!prev && prev.turn === combat.turn;
  const cardPlayed = sameTurn && fresh.some((line) => line.text.startsWith('Play '));
  const you = root.querySelector<HTMLElement>('[data-who="you"]');
  if (you) {
    const kind = critterKindOf(you);
    you.classList.toggle('is-down', combat.player.hp <= 0);
    if (prev && combat.player.hp < prev.playerHp) {
      const impactAt = cardPlayed ? 300 : 180;
      if (!kind) kick(you, 'fx-hurt', cardPlayed);
      kick(you, 'fx-hit', cardPlayed);
      floatNum(you, `-${prev.playerHp - combat.player.hp}`, 'hurt', cardPlayed, impactAt);
      const field = root.querySelector<HTMLElement>('.field');
      if (field) {
        if (impactAt <= 0) kick(field, 'fx-shake', cardPlayed);
        else window.setTimeout(() => kick(field, 'fx-shake', cardPlayed), impactAt);
      }
    }
    if (prev && combat.player.block > prev.playerBlock) {
      kick(you, 'fx-block', cardPlayed);
      floatNum(you, `+${combat.player.block - prev.playerBlock}`, 'block', cardPlayed);
    }
    if (kind && prev) {
      const plays = sameTurn ? fresh.filter((line) => line.text.startsWith('Play ')) : [];
      const target = struckEnemy(root, combat, fresh);
      if (combat.player.hp <= 0 && prev.playerHp > 0) playCritterPose(you, 'faint', { kind });
      else if (plays.length) {
        let delay = 0;
        for (const play of plays) {
          const motion = playMotion(getState().character, play.text);
          if (!motion) continue;
          const reps = poseRepeatsPerHit(motion.type) ? Math.max(1, countEnemyTakes(combat, fresh)) : 1;
          for (let i = 0; i < reps; i += 1) {
            playCritterPose(you, motion.pose, { kind, target, delay });
            delay += HIT_POSE_GAP;
          }
        }
      } else if (combat.player.hp < prev.playerHp) {
        const hits = Math.max(1, countEnemyStrikes(fresh));
        for (let i = 0; i < hits; i += 1) {
          playCritterPose(you, 'hurt', { kind, delay: (cardPlayed ? 280 : 0) + i * HIT_POSE_GAP });
        }
      } else if (fresh.some((line) => line.text.includes('Fully blocked.'))) {
        playCritterPose(you, 'brace', { kind });
      }
    }
    paintPlate(you, combat.player.hp, combat.player.maxHp, combat.player, heroName());
  }
  const foes = root.querySelector('.foes');
  if (foes) {
    combat.enemies.forEach((enemy, index) => {
      let node = foes.querySelector<HTMLElement>(`[data-id="${CSS.escape(enemy.uid)}"]`);
      const born = !node;
      if (!node) {
        const wrap = document.createElement('div');
        wrap.innerHTML = fighterEnemy(enemy, combat, 'fx-enter').trim();
        node = wrap.firstElementChild as HTMLElement | null;
        if (node) {
          foes.appendChild(node);
          revealCritters(node);
          clearEntrance();
        }
      }
      if (!node) return;
      const before = prev?.enemies[enemy.uid];
      const kind = critterKindOf(node);
      if (before && !born) {
        const action = enemyAction(enemy.name, fresh);
        const died = enemy.hp <= 0 && before.hp > 0;
        const windup = (cardPlayed ? 280 : 0) + index * 150;
        if (enemy.hp < before.hp) {
          const impactAt = (cardPlayed ? 280 : 0) + 220;
          if (!kind) kick(node, 'fx-hurt', cardPlayed);
          kick(node, 'fx-hit', cardPlayed);
          floatNum(node, `-${before.hp - enemy.hp}`, 'hurt', cardPlayed, impactAt);
        }
        if (kind && died) playCritterPose(node, 'faint', { kind, delay: windup });
        else if (kind && action === 'attack') {
          const hits = Math.max(1, countNamedHits(enemy.name, fresh));
          for (let i = 0; i < hits; i += 1) {
            playCritterPose(node, attackPose(kind), { kind, target: you, delay: windup + i * HIT_POSE_GAP });
          }
        } else if (kind && action === 'howl') playCritterPose(node, 'howl', { kind, delay: windup });
        else if (kind && enemy.hp < before.hp) playCritterPose(node, 'hurt', { kind, delay: windup });
        else if (kind && action === 'block') playCritterPose(node, 'brace', { kind, delay: windup });
        else if (kind && action === 'call') playCritterPose(node, callPose(kind), { kind, delay: windup });
        else if (!kind && action === 'attack') {
          const hits = Math.max(1, countNamedHits(enemy.name, fresh));
          for (let i = 0; i < hits; i += 1) {
            const at = windup + i * HIT_POSE_GAP;
            if (at <= 0) kick(node, 'fx-lunge');
            else window.setTimeout(() => kick(node, 'fx-lunge'), at);
          }
        }
        if (enemy.block > before.block) {
          kick(node, 'fx-block', cardPlayed);
          floatNum(node, `+${enemy.block - before.block}`, 'block', cardPlayed);
        }
        if (!kind && died) kick(node, 'fx-faint', cardPlayed);
      }
      paintEnemy(node, enemy, combat);
    });
    foes.className = `foes foes-${Math.min(3, Math.max(1, combat.enemies.length))}`;
  }
  syncHand(root, combat, prev, sameTurn, fresh);
  syncChrome(root, combat);
  lastSnap = takeSnap(combat);
}

function heroName(): string {
  return getCharacter(getState().character).name;
}

function critterKindOf(node: HTMLElement): CritterKind | null {
  const kind = node.querySelector<HTMLElement>('.puppet')?.dataset.kind;
  if (kind === 'dog' || kind === 'cat' || kind === 'raccoon' || kind === 'goose' || kind === 'coyote' || kind === 'bugs') {
    return kind;
  }
  return null;
}

const HIT_POSE_GAP = 300;

function enemyAction(name: string, lines: { text: string }[]): 'attack' | 'howl' | 'block' | 'call' | null {
  let action: 'attack' | 'howl' | 'block' | 'call' | null = null;
  for (const line of lines) {
    if (nameStarts(line.text, [name], ' hits for')) action = 'attack';
    else if (line.text.startsWith(`${name} howls`)) action = action === 'attack' ? action : 'howl';
    else if (line.text.startsWith(`${name} gains `) && line.text.includes('Block')) {
      if (!action) action = 'block';
    } else if (
      line.text.startsWith(`${name} applies `) ||
      (line.text.startsWith(`${name} gains `) && line.text.includes('Strength'))
    ) {
      if (!action) action = 'call';
    }
  }
  return action;
}

function countNamedHits(name: string, lines: { text: string }[]): number {
  let hits = 0;
  for (const line of lines) {
    if (nameStarts(line.text, [name], ' hits for')) hits += 1;
  }
  return hits;
}

function countEnemyStrikes(lines: { text: string }[]): number {
  let hits = 0;
  for (const line of lines) {
    if (line.text.includes(' hits for')) hits += 1;
  }
  return hits;
}

function countEnemyTakes(combat: CombatState, lines: { text: string }[]): number {
  const names = combat.enemies.map((enemy) => enemy.name);
  let hits = 0;
  for (const line of lines) {
    if (nameStarts(line.text, names, ' takes ')) hits += 1;
  }
  return hits;
}

function struckEnemy(root: Element, combat: CombatState, fresh: { text: string }[]): HTMLElement | null {
  const names = combat.enemies.map((enemy) => enemy.name);
  const name = fresh.map((line) => nameStarts(line.text, names, ' takes ')).find((hit) => !!hit);
  const enemy = name ? combat.enemies.find((entry) => entry.name === name) : combat.enemies.find((entry) => entry.hp > 0);
  if (!enemy) return null;
  return root.querySelector(`[data-act="enemy"][data-id="${CSS.escape(enemy.uid)}"]`);
}

function renderCombat(combat: CombatState): string {
  const prompt = promptText(combat);
  const pending = combat.pending;
  const targeting = pending?.type === 'target' || pending?.type === 'potion';
  const enemies = combat.enemies.map((enemy) => fighterEnemy(enemy, combat, 'fx-enter')).join('');
  const foeCount = Math.min(3, Math.max(1, combat.enemies.length));
  const handCount = Math.max(1, combat.hand.length);

  const hand = combat.hand
    .map((card, index) => {
      if (pending?.type === 'exhaust') {
        return playCardFace(card, { act: 'exhaust', selected: false, disabled: false, index, total: handCount });
      }
      const selected = pending?.type === 'target' && pending.cardUid === card.uid;
      const playable = cardPlayable(combat, card);
      return playCardFace(card, {
        act: 'play',
        selected,
        disabled: !playable && !selected,
        index,
        total: handCount,
      });
    })
    .join('');

  const potion = getState().potion;
  const potionMeta = potion ? POTIONS[potion] : null;

  return `
    <section class="combat" data-live="1" aria-label="Combat">
      <div class="field${targeting ? ' is-targeting' : ''}" style="background-image:url('${fieldUrl}')">
        <p class="combat-prompt" ${prompt ? '' : 'hidden'}>${escapeHtml(prompt)}</p>
        <button class="pile field-pile pile-draw" type="button" data-act="show-pile" data-pile="draw">Draw ${combat.draw.length}</button>
        <button class="pile field-pile pile-discard" type="button" data-act="show-pile" data-pile="discard">Discard ${combat.discard.length}</button>
        <button class="pile field-pile pile-exhaust" type="button" data-act="show-pile" data-pile="exhaust">Exhaust ${combat.exhaustPile.length}</button>
        <div class="lane">
          <div class="fighter fighter-you fx-enter ${combat.player.hp <= 0 ? 'is-down' : ''}" data-who="you">
            ${critterHtml(critterForHero(getState().character), { down: combat.player.hp <= 0 })}
            ${plateHtml(heroName(), combat.player.hp, combat.player.maxHp, combat.player, true)}
          </div>
          <div class="foes foes-${foeCount}">${enemies}</div>
        </div>
      </div>
      <div class="combat-dock">
        <div class="energy" aria-label="Energy">${combat.player.energy}<span>/${combat.player.maxEnergy}</span></div>
        <button class="btn small ${potionMeta ? '' : 'secondary'}" type="button" data-act="potion" ${potionMeta && !pending ? '' : 'disabled'} title="${potionMeta ? escapeHtml(potionMeta.text) : 'No potion'}">
          ${potionMeta ? `${potionMeta.emoji} ${escapeHtml(potionMeta.name)}` : 'No potion'}
        </button>
        <button class="btn end-turn" type="button" data-act="end-turn" ${pending || combat.over ? 'disabled' : ''}>End turn</button>
      </div>
      <div class="combat-hand">${hand || '<p class="empty-hand">Hand empty</p>'}</div>
      ${renderLog(combat.log)}
    </section>
  `;
}

function playCardFace(
  card: CardInstance,
  opts: { act: string; selected: boolean; disabled: boolean; index?: number; total?: number },
): string {
  return cardFace(card, {
    act: opts.act,
    id: card.uid,
    selected: opts.selected,
    disabled: opts.disabled,
    index: opts.index,
    total: opts.total,
    extra: '',
  });
}

function cardFace(
  card: CardInstance,
  opts: {
    act?: string;
    id?: string;
    index?: number;
    total?: number;
    selected?: boolean;
    disabled?: boolean;
    extra?: string;
  },
): string {
  const def = getCard(card.defId);
  if (!def) return '';
  const cost = cardEnergy(card);
  const tag = opts.act ? 'button' : 'article';
  const fan =
    opts.index != null && opts.total != null && opts.total > 0
      ? `style="--fan-i:${opts.index};--fan-n:${opts.total}"`
      : '';
  const attrs = [
    opts.act ? `data-act="${opts.act}"` : '',
    opts.id ? `data-id="${escapeHtml(opts.id)}"` : '',
    opts.index != null ? `data-index="${opts.index}"` : '',
    opts.disabled ? 'disabled' : '',
    tag === 'button' ? 'type="button"' : '',
    fan,
  ]
    .filter(Boolean)
    .join(' ');
  const cls = [
    'pcard',
    `r-${def.rarity}`,
    `t-${def.type}`,
    opts.selected ? 'is-selected' : '',
    opts.disabled ? 'is-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return `
    <${tag} class="${cls}" ${attrs}>
      <span class="pcard-cost">${cost}</span>
      <span class="pcard-art" aria-hidden="true"><span class="pcard-emoji">${def.emoji}</span></span>
      <span class="pcard-name">${escapeHtml(cardName(card))}</span>
      <span class="pcard-type">${typeLabel(def.type)}</span>
      <span class="pcard-text">${escapeHtml(cardText(card))}</span>
      ${opts.extra ?? ''}
    </${tag}>
  `;
}

function previewCard(defId: string, opts: { act?: string; id?: string; index?: number; disabled?: boolean; extra?: string }): string {
  return cardFace({ uid: defId, defId, upgraded: false }, opts);
}

function renderReward(s: RunState): string {
  const reward = s.reward!;
  const relic = reward.relicId ? getRelic(reward.relicId) : null;
  const cards = reward.cardDone
    ? ''
    : reward.cards
        .map((id) => previewCard(id, { act: 'take-card', id, extra: '<span class="pcard-price">Take</span>' }))
        .join('');
  return `
    <section class="panel">
      <header>
        <div>
          <h2>Victory</h2>
          <p>+${reward.gold} gold${relic ? ` · ${relic.emoji} ${escapeHtml(relic.name)}` : ''}</p>
        </div>
      </header>
      ${relic ? `<p class="card-note">${escapeHtml(relic.description)}</p>` : ''}
      ${
        reward.cardDone
          ? '<p>Card reward settled.</p>'
          : `<div class="card-row">${cards}</div>
             <div class="row-actions"><button class="btn secondary" type="button" data-act="skip-reward">Skip card</button></div>`
      }
      ${
        reward.cardDone
          ? '<div class="row-actions"><button class="btn" type="button" data-act="leave-reward">Onward</button></div>'
          : ''
      }
      ${renderLog(s.log)}
    </section>
  `;
}

function renderRest(s: RunState): string {
  const heal = Math.floor(s.maxHp * 0.3);
  const upgradeable = s.deck.some(canUpgrade);
  return `
    <section class="panel">
      <header>
        <div>
          <h2>Rest</h2>
          <p>One choice. Then the yard continues.</p>
        </div>
      </header>
      ${
        s.picker === 'upgrade'
          ? renderPicker(s, 'upgrade')
          : `<div class="row-actions">
              <button class="btn" type="button" data-act="rest-heal">Heal ${heal} HP</button>
              <button class="btn secondary" type="button" data-act="rest-upgrade" ${upgradeable ? '' : 'disabled'}>Upgrade a card</button>
            </div>`
      }
      ${renderLog(s.log)}
    </section>
  `;
}

function renderPicker(s: RunState, mode: 'upgrade' | 'remove'): string {
  const cards = s.deck
    .filter((card) => (mode === 'upgrade' ? canUpgrade(card) : true))
    .map((card) => cardFace(card, { act: mode, id: card.uid }))
    .join('');
  return `
    <p>${mode === 'upgrade' ? 'Choose a card to upgrade.' : 'Choose a card to remove.'}</p>
    <div class="card-row">${cards}</div>
    <div class="row-actions"><button class="btn ghost" type="button" data-act="cancel-picker">Back</button></div>
  `;
}

function renderShop(s: RunState): string {
  const shop = s.shop!;
  const cards = shop.cards
    .map((slot, index) =>
      previewCard(slot.item, {
        act: slot.sold ? undefined : 'buy-card',
        index,
        disabled: slot.sold || s.gold < slot.price,
        extra: `<span class="pcard-price">${slot.sold ? 'Sold' : `${slot.price}g`}</span>`,
      }),
    )
    .join('');
  const relics = shop.relics
    .map((slot, index) => {
      const relic = getRelic(slot.item);
      if (!relic) return '';
      const disabled = slot.sold || s.gold < slot.price;
      return `
        <button class="relic-card r-${relic.rarity}" type="button" data-act="buy-relic" data-index="${index}" ${disabled ? 'disabled' : ''}>
          <span class="emoji">${relic.emoji}</span>
          <strong>${escapeHtml(relic.name)}</strong>
          <span>${escapeHtml(relic.description)}</span>
          <em>${slot.sold ? 'Sold' : `${slot.price}g`}</em>
        </button>
      `;
    })
    .join('');
  const potion = shop.potion;
  const potionMeta = potion ? POTIONS[potion.item] : null;
  return `
    <section class="panel">
      <header>
        <div>
          <h2>Shop</h2>
          <p>🪙 ${s.gold} gold · one potion slot</p>
        </div>
      </header>
      <div class="card-row">${cards}</div>
      <div class="relic-shop">${relics}</div>
      ${
        potion && potionMeta
          ? `<div class="row-actions">
              <button class="btn secondary" type="button" data-act="buy-potion" ${potion.sold || s.potion || s.gold < potion.price ? 'disabled' : ''}>
                ${potionMeta.emoji} ${escapeHtml(potionMeta.name)} · ${potion.sold ? 'Sold' : `${potion.price}g`}
              </button>
            </div>
            <p class="card-note">${escapeHtml(potionMeta.text)}</p>`
          : '<p class="card-note">Potion slot is full, so the counter skips it.</p>'
      }
      <div class="row-actions">
        <button class="btn secondary" type="button" data-act="shop-remove-open" ${s.deck.length <= 1 || s.gold < shop.removePrice ? 'disabled' : ''}>
          Remove a card · ${shop.removePrice}g
        </button>
        <button class="btn" type="button" data-act="leave-shop">Leave</button>
      </div>
      ${renderLog(s.log)}
    </section>
  `;
}

function renderEvent(s: RunState): string {
  if (s.picker === 'upgrade' || s.picker === 'remove') {
    return `<section class="panel"><h2>${s.picker === 'upgrade' ? 'Upgrade' : 'Remove'}</h2>${renderPicker(s, s.picker)}</section>`;
  }
  const view = eventPresentation();
  if (!view) return '<section class="panel"><p>The yard is quiet.</p></section>';
  const choices = view.choices
    .map((choice) => `<button class="btn" type="button" data-act="event-choice" data-id="${escapeHtml(choice.id)}">${escapeHtml(choice.label)}</button>`)
    .join('');
  return `
    <section class="panel">
      <header>
        <div>
          <div class="emoji">${view.emoji}</div>
          <h2>${escapeHtml(view.title)}</h2>
          <p>${escapeHtml(view.body)}</p>
        </div>
      </header>
      <div class="row-actions stack">${choices}</div>
      ${renderLog(s.log)}
    </section>
  `;
}

function renderBossRelic(s: RunState): string {
  const cards = s.relicChoices
    .map((id) => {
      const relic = getRelic(id);
      if (!relic) return '';
      return `
        <button class="relic-card r-${relic.rarity}" type="button" data-act="boss-relic" data-id="${escapeHtml(id)}">
          <span class="emoji">${relic.emoji}</span>
          <strong>${escapeHtml(relic.name)}</strong>
          <span>${escapeHtml(relic.description)}</span>
        </button>
      `;
    })
    .join('');
  return `
    <section class="panel">
      <header>
        <div>
          <h2>Boss relic</h2>
          <p>Take one. The next act will not wait.</p>
        </div>
      </header>
      <div class="relic-shop">${cards}</div>
      ${renderLog(s.log)}
    </section>
  `;
}

function renderSheet(): string {
  if (!sheet) return '';
  const cards = sheet.cards
    .map((card) =>
      cardFace(card, {
        act: sheet?.pick === 'shop-remove' ? 'shop-remove' : undefined,
        id: card.uid,
      }),
    )
    .join('');
  return `
    <div class="sheet-back">
      <button class="sheet-dismiss" type="button" data-act="close-sheet" aria-label="Close"></button>
      <div class="sheet-panel panel">
        <header>
          <h2>${escapeHtml(sheet.title)}</h2>
          <button class="btn small ghost" type="button" data-act="close-sheet">Close</button>
        </header>
        <div class="card-row">${cards || '<p>Empty.</p>'}</div>
      </div>
    </div>
  `;
}

function renderLog(lines: { text: string; tone?: string }[]): string {
  if (!lines.length) return '';
  return `
    <section class="log-panel" aria-label="Combat log">
      <ul class="log">
        ${lines
          .slice(0, 6)
          .map((line) => `<li class="${line.tone ?? 'neutral'}">${escapeHtml(line.text)}</li>`)
          .join('')}
      </ul>
    </section>
  `;
}

function statusChips(
  body: { block: number; strength: number; dexterity: number; weak: number; vulnerable: number; poison: number },
  skipBlock = false,
): string {
  const bits: string[] = [];
  if (!skipBlock && body.block > 0) bits.push(`🛡️ ${body.block}`);
  if (body.strength) bits.push(`💪 ${body.strength}`);
  if (body.dexterity) bits.push(`Dex ${body.dexterity}`);
  if (body.weak) bits.push(`Weak ${body.weak}`);
  if (body.vulnerable) bits.push(`Vuln ${body.vulnerable}`);
  if (body.poison) bits.push(`☠️ ${body.poison}`);
  return bits.map((bit) => `<span class="chip">${bit}</span>`).join('');
}

function typeLabel(type: string): string {
  if (type === 'attack') return 'Attack';
  if (type === 'skill') return 'Skill';
  if (type === 'power') return 'Power';
  return 'Curse';
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
