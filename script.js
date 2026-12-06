/*
 * BIRRWIN - SPORTSBOOK FRONT-END (DEMO MODE)
 * Demo only: no real funds or real wagers.
 */

let balance = 2500.00;
let activeSport = 'ALL';
let activeLeague = null;
let onlyLive = false;
let betSlip = [];
let placedBets = [];

const money = (amount) => `ETB ${Number(amount || 0).toLocaleString('en-ET', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})}`;

const sportCategories = [
  { id: 'ALL', name: 'All Sports', color: 'text-amber-400', icon: '▦' },
  { id: 'Football', name: 'Football', color: 'text-emerald-400', icon: '⚽' },
  { id: 'Basketball', name: 'Basketball', color: 'text-orange-400', icon: '🏀' },
  { id: 'Tennis', name: 'Tennis', color: 'text-lime-400', icon: '🎾' },
  { id: 'Esports', name: 'Esports', color: 'text-purple-400', icon: '🎮' },
  { id: 'Ice Hockey', name: 'Ice Hockey', color: 'text-cyan-400', icon: '🏒' }
];

// Sample fixtures and odds — not live data.
const matches = [
  {
    id: 'm1', sport: 'Football', league: 'UEFA Champions League',
    time: "2nd Half 67'", isLive: true,
    home: 'Real Madrid', homeBadge: 'RM',
    homeColor: 'from-white to-slate-300 text-slate-900',
    away: 'Manchester City', awayBadge: 'MC',
    awayColor: 'from-sky-400 to-blue-600 text-white',
    score: '2 - 2',
    odds: { '1': 2.35, 'X': 3.15, '2': 2.85, '1X': 1.38, '12': 1.32, 'X2': 1.52 }
  },
  {
    id: 'm2', sport: 'Football', league: 'Premier League',
    time: "1st Half 34'", isLive: true,
    home: 'Arsenal', homeBadge: 'ARS',
    homeColor: 'from-red-500 to-rose-700 text-white',
    away: 'Liverpool', awayBadge: 'LIV',
    awayColor: 'from-red-700 to-red-900 text-white',
    score: '1 - 0',
    odds: { '1': 1.82, 'X': 3.65, '2': 4.20, '1X': 1.22, '12': 1.28, 'X2': 1.92 }
  },
  {
    id: 'm3', sport: 'Basketball', league: 'NBA Regular Season',
    time: 'Q3 05:18', isLive: true,
    home: 'LA Lakers', homeBadge: 'LAL',
    homeColor: 'from-purple-600 to-amber-500 text-white',
    away: 'Golden State Warriors', awayBadge: 'GSW',
    awayColor: 'from-blue-600 to-yellow-400 text-white',
    score: '89 - 84',
    odds: { '1': 1.68, 'X': null, '2': 2.18, '1X': null, '12': null, 'X2': null }
  },
  {
    id: 'm4', sport: 'Tennis', league: 'ATP Finals',
    time: 'Set 2 • 4-3', isLive: true,
    home: 'Carlos Alcaraz', homeBadge: 'CA',
    homeColor: 'from-amber-500 to-red-600 text-white',
    away: 'Jannik Sinner', awayBadge: 'JS',
    awayColor: 'from-emerald-500 to-teal-700 text-white',
    score: '1 - 0',
    odds: { '1': 1.75, 'X': null, '2': 2.05, '1X': null, '12': null, 'X2': null }
  },
  {
    id: 'm5', sport: 'Esports', league: 'CS2 Major Championship',
    time: 'MAP 3 (11-9)', isLive: true,
    home: 'Natus Vincere', homeBadge: 'NAVI',
    homeColor: 'from-yellow-400 to-amber-600 text-slate-950',
    away: 'FaZe Clan', awayBadge: 'FAZE',
    awayColor: 'from-rose-600 to-slate-900 text-white',
    score: '1 - 1',
    odds: { '1': 1.62, 'X': null, '2': 2.25, '1X': null, '12': null, 'X2': null }
  },
  {
    id: 'm6', sport: 'Ice Hockey', league: 'NHL Regular Season',
    time: 'Today, 21:00', isLive: false,
    home: 'Toronto Maple Leafs', homeBadge: 'TOR',
    homeColor: 'from-blue-600 to-blue-800 text-white',
    away: 'Boston Bruins', awayBadge: 'BOS',
    awayColor: 'from-amber-400 to-slate-900 text-white',
    score: 'vs',
    odds: { '1': 2.10, 'X': 4.10, '2': 2.75, '1X': 1.42, '12': 1.24, 'X2': 1.68 }
  },
  {
    id: 'm7', sport: 'Basketball', league: 'NBA Regular Season',
    time: 'Today, 22:30', isLive: false,
    home: 'Boston Celtics', homeBadge: 'BOS',
    homeColor: 'from-emerald-600 to-green-800 text-white',
    away: 'Denver Nuggets', awayBadge: 'DEN',
    awayColor: 'from-indigo-700 to-amber-500 text-white',
    score: 'vs',
    odds: { '1': 1.78, 'X': null, '2': 2.04, '1X': null, '12': null, 'X2': null }
  }
];


document.addEventListener('DOMContentLoaded', async () => {
  ensureCompatibleLayout();
  renderSportNavigation();
  renderMatches();
  renderBetSlip();
  updateBalanceUI();
  startClock();
  bindSearch();

  await loadSavedBets();
  renderHistory();
});


function ensureCompatibleLayout() {
  document.querySelectorAll('button[onclick^="setQuickStake("]').forEach(button => {
    const match = button.getAttribute('onclick').match(/setQuickStake\((\d+)\)/);
    if (match) button.textContent = `ETB ${Number(match[1]).toLocaleString('en-ET')}`;
  });

  document.querySelectorAll('label, span, p, div').forEach(element => {
    if (element.children.length === 0 && element.textContent.trim() === 'Wager Amount ($)') {
      element.textContent = 'Wager Amount (ETB)';
    }
  });

  const container = document.getElementById('matches-container');

  if (container && !document.getElementById('horizontal-sport-bar')) {
    const bar = document.createElement('div');
    bar.id = 'horizontal-sport-bar';
    bar.className = 'flex gap-2 overflow-x-auto pb-3';
    container.parentNode.insertBefore(bar, container);
  }

  if (container && !document.getElementById('active-filter-badge')) {
    const badge = document.createElement('span');
    badge.id = 'active-filter-badge';
    badge.className = 'inline-flex mb-3 px-2 py-1 rounded bg-slate-800 text-amber-400 text-xs font-bold';
    badge.textContent = 'ALL SPORTS';
    container.parentNode.insertBefore(badge, container);
  }

  const slipList = document.getElementById('slip-items');
  const aside = slipList?.closest('aside');

  if (aside && !document.getElementById('panel-mybets')) {
    const originalChildren = Array.from(aside.children);
    const slipPanel = document.createElement('div');
    slipPanel.id = 'panel-betslip';
   slipPanel.className = 'flex flex-col flex-1 min-h-0 overflow-hidden';

    originalChildren.forEach(child => slipPanel.appendChild(child));

    const tabs = document.createElement('div');
    tabs.className = 'grid grid-cols-2 border-b border-slate-800 mb-3';
    tabs.innerHTML = `
      <button id="tab-betslip" type="button"
        class="py-3 text-xs font-extrabold border-b-2 border-amber-400 text-amber-400"
        onclick="switchRightPanel('SLIP')">Bet Slip</button>
      <button id="tab-mybets" type="button"
        class="py-3 text-xs font-extrabold border-b-2 border-transparent text-slate-400"
        onclick="switchRightPanel('HISTORY')">
        My Bets <span id="history-count">0</span>
      </button>`;

    const historyPanel = document.createElement('div');
    historyPanel.id = 'panel-mybets';
    historyPanel.className = 'hidden space-y-3';
    historyPanel.innerHTML = '<p class="text-xs text-slate-500 text-center py-8">No demo tickets yet.</p>';

    aside.append(tabs, slipPanel, historyPanel);
  }
}

function startClock() {
  const update = () => {
    const clock = document.getElementById('live-clock');
    if (clock) clock.textContent = new Date().toLocaleTimeString();
  };
  update();
  setInterval(update, 1000);
}

function bindSearch() {
  const search = document.getElementById('search-input');
  if (search) search.addEventListener('input', renderMatches);
}
// ==========================================
// SPORTS NAVIGATION
// ==========================================

function renderSportNavigation() {
  const sidebarList = document.getElementById('sidebar-sports-list');
  const horizontalBar = document.getElementById('horizontal-sport-bar');

  if (sidebarList) {
    sidebarList.innerHTML = sportCategories.map(cat => {
      const count = cat.id === 'ALL'
        ? matches.length
        : matches.filter(m => m.sport === cat.id).length;

      const isActive = activeSport === cat.id && !activeLeague;

      return `
        <button type="button" onclick="selectSport('${cat.id}')"
          class="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold transition ${
            isActive
              ? 'bg-amber-400 text-slate-950 font-extrabold'
              : 'text-slate-300 hover:bg-[#1a2232]'
          }">
          <span class="flex items-center gap-2.5">
            <span class="${isActive ? 'text-slate-950' : cat.color}">${cat.icon}</span>
            <span>${cat.name}</span>
          </span>
          <span class="font-mono text-[11px] px-1.5 py-0.5 rounded ${
            isActive ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400'
          }">${count}</span>
        </button>
      `;
    }).join('');
  }

  if (horizontalBar) {
    horizontalBar.innerHTML = sportCategories.map(cat => {
      const isActive = activeSport === cat.id && !activeLeague;

      return `
        <button type="button" onclick="selectSport('${cat.id}')"
          class="shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition ${
            isActive
              ? 'bg-amber-400 border-amber-300 text-slate-950'
              : 'bg-[#151b26] hover:bg-[#1c2433] border-slate-800 text-slate-300'
          }">
          <span class="${isActive ? 'text-slate-950' : cat.color}">${cat.icon}</span>
          <span>${cat.name}</span>
        </button>
      `;
    }).join('');
  }
}

function selectSport(sportId) {
  activeSport = sportId;
  activeLeague = null;
  onlyLive = false;

  const badge = document.getElementById('active-filter-badge');
  if (badge) {
    badge.textContent = sportId === 'ALL'
      ? 'ALL SPORTS'
      : sportId.toUpperCase();
  }

  renderSportNavigation();
  renderMatches();
}

function filterByLeague(leagueName) {
  activeLeague = leagueName;
  onlyLive = false;

  const badge = document.getElementById('active-filter-badge');
  if (badge) badge.textContent = leagueName.toUpperCase();

  renderSportNavigation();
  renderMatches();
}

// ==========================================
// MAIN TABS
// ==========================================

function setMainTab(tab, clickedButton) {
  document.querySelectorAll('.nav-tab').forEach(button => {
    button.className =
      'nav-tab flex items-center gap-2 px-3.5 py-2 rounded-lg text-slate-300 hover:bg-slate-800 font-bold text-xs uppercase tracking-wide transition';
  });

  if (clickedButton) {
    clickedButton.className =
      'nav-tab flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wide transition';
  }

  if (tab === 'LIVE') {
    activeSport = 'ALL';
    activeLeague = null;
    onlyLive = true;

    const badge = document.getElementById('active-filter-badge');
    if (badge) badge.textContent = 'LIVE IN-PLAY';

    renderSportNavigation();
    renderMatches();
  } else if (tab === 'ESPORTS') {
    selectSport('Esports');
  } else {
    selectSport('ALL');
  }
}

// ==========================================
// MATCH DISPLAY
// ==========================================

function renderMatches(flashMap = {}) {
  const container = document.getElementById('matches-container');
  if (!container) return;

  const searchInput = document.getElementById('search-input');
  const query = (searchInput?.value || '').toLowerCase().trim();

  const filtered = matches.filter(match => {
    if (onlyLive && !match.isLive) return false;

    if (
      activeLeague &&
      !match.league.toLowerCase().includes(activeLeague.toLowerCase())
    ) return false;

    if (
      !activeLeague &&
      activeSport !== 'ALL' &&
      match.sport !== activeSport
    ) return false;

    if (
      query &&
      !match.home.toLowerCase().includes(query) &&
      !match.away.toLowerCase().includes(query) &&
      !match.league.toLowerCase().includes(query)
    ) return false;

    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="bg-[#151b26] border border-slate-800 rounded-xl p-8 text-center text-slate-400 text-sm">
        No events match your current filter.
      </div>
    `;
    return;
  }

  const marketKeys = ['1', 'X', '2', '1X', '12', 'X2'];

  container.innerHTML = filtered.map(match => {
    const sport = sportCategories.find(cat => cat.id === match.sport);
    const sportIcon = sport ? sport.icon : '';

    return `
      <div class="bg-[#151b26] hover:bg-[#18202d] border border-slate-800/90 rounded-xl overflow-hidden transition">

        <div class="bg-[#11161f] px-3.5 py-1.5 border-b border-slate-800/70 flex items-center justify-between text-[11px]">
          <div class="flex items-center gap-2 text-slate-400 font-semibold">
            <span class="text-amber-400">${sportIcon}</span>
            <span>${match.league}</span>
          </div>

          <div class="flex items-center gap-2">
            ${
              match.isLive
                ? `<span class="flex items-center gap-1.5 text-emerald-400 font-bold">
                     <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                     ${match.time}
                   </span>`
                : `<span class="text-slate-400 font-mono">${match.time}</span>`
            }
          </div>
        </div>

        <div class="p-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3">

          <div class="flex items-center justify-between flex-1 pr-2">
            <div class="space-y-2">

              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-full bg-gradient-to-br ${match.homeColor} text-[9px] font-black flex items-center justify-center shadow">
                  ${match.homeBadge}
                </span>
                <span class="font-bold text-sm text-white">${match.home}</span>
              </div>

              <div class="flex items-center gap-2.5">
                <span class="w-6 h-6 rounded-full bg-gradient-to-br ${match.awayColor} text-[9px] font-black flex items-center justify-center shadow">
                  ${match.awayBadge}
                </span>
                <span class="font-bold text-sm text-white">${match.away}</span>
              </div>

            </div>

            <span class="font-mono text-sm font-black px-3 py-1.5 rounded-lg bg-[#0b0e14] border border-slate-800 text-amber-400">
              ${match.score}
            </span>
          </div>

          <div class="grid grid-cols-3 sm:grid-cols-6 gap-1.5 w-full xl:w-[390px]">
            ${marketKeys.map(key =>
              renderOddsCell(
                match,
                key,
                match.odds[key],
                flashMap[`${match.id}-${key}`] || ''
              )
            ).join('')}
          </div>

        </div>
      </div>
    `;
  }).join('');
}

function renderOddsCell(match, marketKey, value, flashClass = '') {
  if (value === null || value === undefined) {
    return `
      <div class="bg-[#10151f] border border-slate-800/50 rounded-lg py-2 px-1 flex flex-col items-center justify-center text-slate-600">
        <span class="text-[9px] font-bold">${marketKey}</span>
        <span class="text-xs mt-1">🔒</span>
      </div>
    `;
  }

  const isSelected = betSlip.some(item =>
    item.matchId === match.id && item.market === marketKey
  );

  return `
    <button type="button"
      onclick="toggleBet('${match.id}', '${marketKey}')"
      class="${flashClass} ${
        isSelected
          ? 'bg-amber-400 border-amber-300 text-slate-950'
          : 'bg-[#1c2331] hover:bg-[#252f42] border-[#2a3447] text-white'
      } border rounded-lg py-1.5 px-1 flex flex-col items-center justify-center transition duration-150 cursor-pointer">

      <span class="text-[9px] font-bold ${
        isSelected ? 'text-slate-900' : 'text-slate-400'
      }">${marketKey}</span>

      <span class="font-mono font-extrabold text-xs">
        ${Number(value).toFixed(2)}
      </span>
    </button>
  `;
}
// ==========================================
// BET SLIP
// ==========================================

function toggleBet(matchId, market) {
  const match = matches.find(m => m.id === matchId);
  if (!match) return;

  const index = betSlip.findIndex(item => item.matchId === matchId);

  const marketLabels = {
    '1': `${match.home} (Win)`,
    'X': 'Draw',
    '2': `${match.away} (Win)`,
    '1X': `${match.home} or Draw`,
    '12': `${match.home} or ${match.away}`,
    'X2': `Draw or ${match.away}`
  };

  if (index > -1) {
    if (betSlip[index].market === market) {
      betSlip.splice(index, 1);
    } else {
      betSlip[index] = {
        matchId,
        matchTitle: `${match.home} vs ${match.away}`,
        market,
        label: marketLabels[market],
        odds: match.odds[market]
      };
    }
  } else {
    betSlip.push({
      matchId,
      matchTitle: `${match.home} vs ${match.away}`,
      market,
      label: marketLabels[market],
      odds: match.odds[market]
    });
  }

  renderMatches();
  renderBetSlip();
}

function removeBet(matchId) {
  betSlip = betSlip.filter(item => item.matchId !== matchId);
  renderMatches();
  renderBetSlip();
}

function clearSlip() {
  betSlip = [];
  renderMatches();
  renderBetSlip();
}

function renderBetSlip() {
  const list = document.getElementById('slip-items');
  const count = document.getElementById('slip-count');
  const badge = document.getElementById('bet-type-badge');

  if (!list) return;

  if (count) count.textContent = betSlip.length;

  if (badge) {
    badge.textContent = betSlip.length > 1
      ? `Accumulator (${betSlip.length})`
      : 'Single Bet';
  }

  if (betSlip.length === 0) {
    list.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center text-slate-500 px-4">
        <div class="w-12 h-12 rounded-2xl bg-[#18202e] border border-slate-800 flex items-center justify-center text-amber-400 mb-3">
          <span class="text-2xl">＋</span>
        </div>
        <p class="text-xs font-bold text-slate-300">
          Click any odds to add to slip
        </p>
        <p class="text-[11px] text-slate-500 mt-1">
          Select 3+ events for an automatic +15% demo accumulator bonus.
        </p>
      </div>
    `;
  } else {
    list.innerHTML = betSlip.map(item => `
      <div class="bg-[#18202e] border border-slate-800 rounded-xl p-3 relative">

        <button type="button"
          onclick="removeBet('${item.matchId}')"
          class="absolute top-2.5 right-2.5 text-slate-500 hover:text-rose-400 text-xs font-bold">
          ✕
        </button>

        <div class="text-[11px] text-slate-400 pr-5 font-medium">
          ${item.matchTitle}
        </div>

        <div class="flex items-center justify-between mt-1.5">
          <span class="text-xs font-extrabold text-white">${item.label}</span>
          <span class="font-mono text-xs font-black bg-amber-400 text-slate-950 px-2 py-0.5 rounded">
            ${item.odds.toFixed(2)}
          </span>
        </div>

      </div>
    `).join('');
  }

  updateCalculations();
}

// ==========================================
// STAKE AND PAYOUT CALCULATIONS
// ==========================================

function setQuickStake(value) {
  const input = document.getElementById('stake-input');
  if (!input) return;

  input.value = value;
  updateCalculations();
}

function setMaxStake() {
  const input = document.getElementById('stake-input');
  if (!input) return;

  input.value = Math.floor(balance);
  updateCalculations();
}

function updateCalculations() {
  const stakeInput = document.getElementById('stake-input');
  const totalOddsEl = document.getElementById('total-odds');
  const payoutEl = document.getElementById('est-payout');
  const boostRow = document.getElementById('boost-row');
  const boostAmountEl = document.getElementById('boost-amount');
  const placeButton = document.getElementById('place-bet-btn');

  if (!stakeInput || !totalOddsEl || !payoutEl || !placeButton) return;

  const stake = Number(stakeInput.value) || 0;

  const validStake =
    Number.isFinite(stake) &&
    stake > 0 &&
    stake <= balance;

  if (betSlip.length === 0 || !validStake) {
    totalOddsEl.textContent = '0.00';
    payoutEl.textContent = money(0);

    if (boostRow) boostRow.classList.add('hidden');

    if (boostAmountEl) boostAmountEl.textContent = money(0);

    placeButton.disabled = true;

    placeButton.className =
      'w-full py-3 rounded-xl font-black text-xs uppercase tracking-wider bg-slate-800 text-slate-500 cursor-not-allowed flex items-center justify-center gap-2';

    return;
  }

  const combinedOdds = betSlip.reduce(
    (total, item) => total * item.odds,
    1
  );

  const rawPayout = stake * combinedOdds;

  let bonus = 0;

  if (betSlip.length >= 3) {
    bonus = (rawPayout - stake) * 0.15;

    if (boostRow) boostRow.classList.remove('hidden');

    if (boostAmountEl) {
      boostAmountEl.textContent = `+${money(bonus)}`;
    }
  } else {
    if (boostRow) boostRow.classList.add('hidden');
  }

  totalOddsEl.textContent = combinedOdds.toFixed(2);
  payoutEl.textContent = money(rawPayout + bonus);

  placeButton.disabled = false;

  placeButton.className =
    'w-full py-3 rounded-xl font-black text-xs uppercase tracking-wider bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 shadow-lg cursor-pointer flex items-center justify-center gap-2';
}

// ==========================================
// DEMO BET PLACEMENT
// ==========================================


async function placeBet() {
  const stakeInput = document.getElementById('stake-input');
  if (!stakeInput || betSlip.length === 0) return;

  const stake = Number(stakeInput.value) || 0;

  if (!Number.isFinite(stake) || stake <= 0) {
    showToast('Enter a valid stake amount.');
    return;
  }

  if (stake > balance) {
    showToast('Insufficient demo balance!');
    return;
  }

  try {
    const { data: { user }, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !user) {
      showToast('Please log in before placing a demo bet.');
      return;
    }

    const combinedOdds = betSlip.reduce(
      (total, item) => total * item.odds,
      1
    );

    const potentialPayout = stake * combinedOdds;

    const selections = betSlip.map(item => ({ ...item }));

    const { error } = await supabaseClient
      .from('demo_bets')
      .insert({
        user_id: user.id,
        stake: stake,
        potential_payout: potentialPayout,
        selections: selections
      });

    if (error) {
      console.error('Supabase bet error:', error);
      showToast('Could not save your demo bet. Please try again.');
      return;
    }

    balance -= stake;
    updateBalanceUI();

    const ticket = {
      id: `DEMO-${Math.floor(100000 + Math.random() * 900000)}`,
      type: selections.length > 1
        ? `Accumulator (${selections.length})`
        : 'Single',
      selections: selections,
      stake: stake,
      odds: combinedOdds.toFixed(2),
      payout: money(potentialPayout),
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      }),
      status: 'DEMO ACCEPTED'
    };

    placedBets.unshift(ticket);

    renderHistory();
    showToast(`Demo ticket saved: ${ticket.id}`);

    clearSlip();

  } catch (error) {
    console.error('Bet placement error:', error);
    showToast('Something went wrong. Please try again.');
  }
}


async function loadSavedBets() {
  try {
    const { data: { user }, error: userError } =
      await supabaseClient.auth.getUser();

    if (userError || !user) {
      placedBets = [];
      return;
    }

    const { data, error } = await supabaseClient
      .from('demo_bets')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Could not load saved bets:', error);
      showToast('Could not load saved demo bets.');
      return;
    }

    placedBets = (data || []).map(bet => ({
      id: `DB-${bet.id}`,
      selections: bet.selections || [],
      stake: Number(bet.stake),
      odds: (
        Number(bet.potential_payout) / Number(bet.stake)
      ).toFixed(2),
      payout: money(Number(bet.potential_payout)),
      time: new Date(bet.created_at).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      }),
      status: 'DEMO ACCEPTED'
    }));

  } catch (error) {
    console.error('Saved bets loading error:', error);
    showToast('Unable to load saved demo bets.');
  }
}

// ==========================================
// MY BETS HISTORY
// ==========================================

function renderHistory() {
  const panel = document.getElementById('panel-mybets');
  const count = document.getElementById('history-count');

  if (count) count.textContent = placedBets.length;
  if (!panel) return;

  if (placedBets.length === 0) {
    panel.innerHTML = `
      <div class="text-center text-slate-500 text-xs py-8">
        No demo tickets yet.
      </div>
    `;
    return;
  }

  panel.innerHTML = placedBets.map(ticket => `
    <div class="bg-[#18202e] border border-slate-800 rounded-xl p-3 space-y-2">

      <div class="flex items-center justify-between text-[11px] border-b border-slate-800 pb-1.5">
        <span class="font-mono font-bold text-amber-400">${ticket.id}</span>
        <span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold text-[10px]">
          ${ticket.status}
        </span>
      </div>

      <div class="space-y-1">
        ${ticket.selections.map(selection => `
          <div class="flex justify-between text-xs gap-2">
            <span class="text-slate-300 truncate">
              ${selection.label}
            </span>
            <span class="font-mono font-bold text-white">
              ${selection.odds.toFixed(2)}
            </span>
          </div>
        `).join('')}
      </div>

      <div class="flex items-center justify-between pt-1.5 border-t border-slate-800 text-xs">
        <span class="text-slate-400">
          Stake:
          <strong class="text-white font-mono">
            ${money(ticket.stake)}
          </strong>
        </span>

        <span class="text-slate-400">
          Potential payout:
          <strong class="text-emerald-400 font-mono">
            ${ticket.payout}
          </strong>
        </span>
      </div>

      <div class="text-[10px] text-slate-500">
        ${ticket.time} · Demo ticket only
      </div>

    </div>
  `).join('');
}

// ==========================================
// RIGHT PANEL SWITCHING
// ==========================================

function switchRightPanel(panel) {
  const slipPanel = document.getElementById('panel-betslip');
  const historyPanel = document.getElementById('panel-mybets');
  const tabSlip = document.getElementById('tab-betslip');
  const tabHistory = document.getElementById('tab-mybets');

  if (!slipPanel || !historyPanel) return;

  const showSlip = panel === 'SLIP';

  slipPanel.classList.toggle('hidden', !showSlip);
  historyPanel.classList.toggle('hidden', showSlip);

  if (tabSlip) {
    tabSlip.className = showSlip
      ? 'py-3 text-xs font-extrabold uppercase tracking-wider border-b-2 border-amber-400 text-amber-400 flex items-center justify-center gap-2'
      : 'py-3 text-xs font-extrabold uppercase tracking-wider border-b-2 border-transparent text-slate-400 hover:text-white flex items-center justify-center gap-2';
  }

  if (tabHistory) {
    tabHistory.className = !showSlip
      ? 'py-3 text-xs font-extrabold uppercase tracking-wider border-b-2 border-amber-400 text-amber-400 flex items-center justify-center gap-2'
      : 'py-3 text-xs font-extrabold uppercase tracking-wider border-b-2 border-transparent text-slate-400 hover:text-white flex items-center justify-center gap-2';
  }
}

// ==========================================
// DEMO WALLET
// ==========================================

function updateBalanceUI() {
  const balanceElement = document.getElementById('user-balance');
  if (balanceElement) {
    balanceElement.textContent = money(balance);
  }
}

function depositFunds() {
  showToast('Demo deposits are disabled. No real funds are added.');
}

// ==========================================
// NOTIFICATIONS
// ==========================================

function showToast(message) {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-msg');

  if (!toast || !toastMessage) {
    alert(message);
    return;
  }

  toastMessage.textContent = message;

  toast.classList.remove(
    'opacity-0',
    'pointer-events-none'
  );

  setTimeout(() => {
    toast.classList.add(
      'opacity-0',
      'pointer-events-none'
    );
  }, 3000);
}

// ==========================================
// END OF BIRRWIN SCRIPT
// ==========================================
// =====================================
// BIRRWIN THEME SWITCHER
// =====================================

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('birrwin-theme', theme);
}

function loadTheme() {
  const savedTheme = localStorage.getItem('birrwin-theme') || 'dark';
  setTheme(savedTheme);
}

document.addEventListener('DOMContentLoaded', loadTheme);
// =====================================
// BIRRWIN MOBILE NAVIGATION
// =====================================

function switchMobileTab(tab) {
  const workspace = document.getElementById('main-workspace');
  const header = document.getElementById('main-header');

if (header) {
  header.classList.toggle('hidden', tab !== 'matches');
}
  const main = workspace?.querySelector('main');
  const betSlip = workspace?.querySelector('#panel-betslip')?.closest('aside');
  const history = document.getElementById('panel-mybets');
  const menu = document.getElementById('mobile-menu-panel');

  if (!workspace || window.innerWidth > 767) return;

  document.querySelectorAll('.mobile-nav-btn').forEach(button => {
    button.classList.toggle(
      'active',
      button.dataset.tab === tab
    );
  });

  if (menu) menu.classList.add('hidden');

  if (tab === 'matches') {
    main?.classList.remove('hidden');
    betSlip?.classList.add('hidden');
    if (menu) menu.classList.add('hidden');
  }

  if (tab === 'betslip') {
    main?.classList.add('hidden');
    betSlip?.classList.remove('hidden');
    switchRightPanel('SLIP');
  }

  if (tab === 'history') {
    main?.classList.add('hidden');
    betSlip?.classList.remove('hidden');
    switchRightPanel('HISTORY');
  }

  if (tab === 'menu') {
    main?.classList.add('hidden');
    betSlip?.classList.add('hidden');
    if (menu) menu.classList.remove('hidden');
  }
}
