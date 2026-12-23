import { useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import { MOCK_OPPONENTS, MOCK_ROOMS } from '../data/words.js';
import { generateRoomCode } from '../utils/gameLogic.js';

export default function DuelLobbyScreen({
  store,
  onUpdatePreferences,
  onStartDuel,
  onBack,
  onOpenHelp,
  showToast,
}) {
  const [activeTab, setActiveTab] = useState('create'); // 'create' | 'join' | 'random'
  const [player1Name, setPlayer1Name] = useState(store.preferences.playerName || 'Player 1');
  const [player2Name, setPlayer2Name] = useState('Player 2');
  const [opponentType, setOpponentType] = useState('local'); // 'local' | 'bot'
  const [turnMode, setTurnMode] = useState('alternating'); // 'alternating' | 'sequential'
  const [privacyCurtain, setPrivacyCurtain] = useState(store.preferences.privacyCurtain ?? true);
  const [roomCode, setRoomCode] = useState(() => generateRoomCode());

  // Join Room state
  const [joinCode, setJoinCode] = useState('');

  // Random Match state
  const [matchStatus, setMatchStatus] = useState('idle'); // 'idle' | 'searching' | 'found'
  const [matchedOpponent, setMatchedOpponent] = useState(null);

  useEffect(() => {
    if (matchStatus !== 'searching') return;
    const timer = setTimeout(() => {
      const opp = MOCK_OPPONENTS[Math.floor(Math.random() * MOCK_OPPONENTS.length)];
      setMatchedOpponent(opp);
      setMatchStatus('found');
    }, 1200);
    return () => clearTimeout(timer);
  }, [matchStatus]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      showToast(`Room ${roomCode} copied!`);
    } catch {
      showToast(`Room code: ${roomCode}`);
    }
  };

  const handleCreateStart = () => {
    const p1 = player1Name.trim() || 'Player 1';
    const p2 =
      opponentType === 'bot'
        ? MOCK_OPPONENTS[Math.floor(Math.random() * MOCK_OPPONENTS.length)].name
        : player2Name.trim() || 'Player 2';

    onUpdatePreferences({ playerName: p1, privacyCurtain });
    onStartDuel({
      roomCode,
      p1Name: p1,
      p2Name: p2,
      isBot: opponentType === 'bot',
      turnMode,
      privacyCurtain: opponentType === 'local' ? privacyCurtain : false,
      modeLabel: `Room ${roomCode}`,
    });
  };

  const handleJoinByCode = (codeToJoin, hostName = null) => {
    const clean = codeToJoin.trim().toUpperCase();
    if (clean.length < 4) {
      showToast('Enter a valid room code (4–6 chars)');
      return;
    }
    const p1 = player1Name.trim() || 'Player 1';
    const mockMatch = MOCK_ROOMS.find((r) => r.code === clean);
    const oppName = hostName || mockMatch?.host || `Host_${clean.slice(0, 3)}`;

    onUpdatePreferences({ playerName: p1 });
    onStartDuel({
      roomCode: clean,
      p1Name: p1,
      p2Name: oppName,
      isBot: true,
      privacyCurtain: false,
      modeLabel: `Room ${clean}`,
    });
  };

  const handleStartRandomMatch = () => {
    if (!matchedOpponent) return;
    const p1 = player1Name.trim() || 'Player 1';
    onUpdatePreferences({ playerName: p1 });
    onStartDuel({
      roomCode: generateRoomCode(),
      p1Name: p1,
      p2Name: matchedOpponent.name,
      p2Avatar: matchedOpponent.avatar,
      isBot: true,
      privacyCurtain: false,
      modeLabel: 'Ranked Duel',
    });
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#0b1120] text-slate-100">
      <Header
        title="2-Player Duel"
        subtitle="Duel Lobby"
        onBack={onBack}
        onOpenHelp={onOpenHelp}
      />

      <main className="safe-bottom mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-4 py-4 sm:py-6">
        {/* Player Name Bar */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Your Display Name
          </label>
          <input
            type="text"
            maxLength={16}
            value={player1Name}
            onChange={(e) => setPlayer1Name(e.target.value)}
            placeholder="Player 1"
            className="mt-1.5 w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-sm font-medium text-white outline-none transition focus:border-emerald-500"
          />
        </div>

        {/* Lobby Mode Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-1.5">
          {[
            { id: 'create', label: 'Create Room' },
            { id: 'join', label: 'Join Room' },
            { id: 'random', label: 'Random Match' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`touch-key rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
                activeTab === tab.id
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/50'
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* CREATE ROOM TAB */}
        {activeTab === 'create' && (
          <section className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg animate-fade-up">
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Room Code
                </p>
                <p className="mt-0.5 font-display text-2xl font-bold tracking-widest text-emerald-400">
                  {roomCode}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRoomCode(generateRoomCode())}
                  className="touch-key rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  New
                </button>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="touch-key rounded-xl bg-slate-800 px-3 py-2 text-xs font-semibold text-emerald-300 border border-emerald-500/30 hover:bg-slate-700"
                >
                  Copy
                </button>
              </div>
            </div>

            {/* Opponent Type */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Opponent Mode
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOpponentType('local')}
                  className={`touch-key rounded-xl border p-3 text-left transition ${
                    opponentType === 'local'
                      ? 'border-emerald-500 bg-emerald-500/10 text-white'
                      : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold sm:text-sm">Local Pass & Play</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    2 players on this device
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setOpponentType('bot')}
                  className={`touch-key rounded-xl border p-3 text-left transition ${
                    opponentType === 'bot'
                      ? 'border-emerald-500 bg-emerald-500/10 text-white'
                      : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold sm:text-sm">Simulated Rival</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    VS smart arena bot
                  </div>
                </button>
              </div>
            </div>

            {/* Turn Style */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Turn Style
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTurnMode('alternating')}
                  className={`touch-key rounded-xl border p-3 text-left transition ${
                    turnMode === 'alternating'
                      ? 'border-emerald-500 bg-emerald-500/10 text-white'
                      : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold sm:text-sm">Alternating</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    1 guess each per turn
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTurnMode('sequential')}
                  className={`touch-key rounded-xl border p-3 text-left transition ${
                    turnMode === 'sequential'
                      ? 'border-emerald-500 bg-emerald-500/10 text-white'
                      : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold sm:text-sm">Full Round</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    P1 finishes, then P2 starts
                  </div>
                </button>
              </div>
            </div>

            {opponentType === 'local' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Player 2 Name
                  </label>
                  <input
                    type="text"
                    maxLength={16}
                    value={player2Name}
                    onChange={(e) => setPlayer2Name(e.target.value)}
                    placeholder="Player 2"
                    className="mt-1.5 w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-sm font-medium text-white outline-none transition focus:border-emerald-500"
                  />
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-200">
                      Turn Privacy Screen
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Hides boards between turns so players can&apos;t peek
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={privacyCurtain}
                    onChange={(e) => setPrivacyCurtain(e.target.checked)}
                    className="h-4 w-4 accent-emerald-500"
                  />
                </label>
              </div>
            )}

            <button
              type="button"
              onClick={handleCreateStart}
              className="touch-key mt-1 w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3.5 font-display text-sm font-bold tracking-wide text-white shadow-lg shadow-emerald-950/50 transition hover:from-emerald-500 hover:to-teal-500 active:scale-[0.98]"
            >
              Start Duel
            </button>
          </section>
        )}

        {/* JOIN ROOM TAB */}
        {activeTab === 'join' && (
          <section className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg animate-fade-up">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Enter Room Code
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="e.g. APEX42"
                  className="min-w-0 flex-1 rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-2.5 font-display text-base font-bold tracking-widest text-white uppercase outline-none transition focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => handleJoinByCode(joinCode)}
                  className="touch-key shrink-0 rounded-xl bg-emerald-600 px-5 py-2.5 font-display text-sm font-bold text-white transition hover:bg-emerald-500 active:scale-95"
                >
                  Join
                </button>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Open Arena Rooms
                </p>
                <span className="text-[11px] text-emerald-400">● {MOCK_ROOMS.length} Live</span>
              </div>

              <div className="space-y-2">
                {MOCK_ROOMS.map((room) => (
                  <div
                    key={room.code}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-bold text-white truncate">
                          {room.host}
                        </span>
                        <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                          {room.rank}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Code: <span className="font-mono text-slate-300">{room.code}</span> · Win{' '}
                        {room.winRate}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleJoinByCode(room.code, room.host)}
                      className="touch-key shrink-0 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/25 active:scale-95"
                    >
                      Join
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* RANDOM MATCH TAB */}
        {activeTab === 'random' && (
          <section className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 text-center shadow-lg animate-fade-up">
            {matchStatus === 'idle' && (
              <>
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-3xl">
                  ⚔️
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Quick Matchmaking
                  </h3>
                  <p className="mt-1 max-w-xs text-xs text-slate-400 sm:text-sm">
                    Get paired with a simulated rival of similar skill for a 6-turn word duel.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMatchStatus('searching')}
                  className="touch-key w-full max-w-xs rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3.5 font-display text-sm font-bold text-white shadow-lg shadow-emerald-950/50 transition hover:from-emerald-500 hover:to-teal-500 active:scale-[0.98]"
                >
                  Find Opponent
                </button>
              </>
            )}

            {matchStatus === 'searching' && (
              <div className="flex flex-col items-center gap-4 py-4">
                <div className="relative flex h-16 w-16 items-center justify-center">
                  <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/30" />
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-emerald-400 bg-slate-900 text-xl">
                    🔍
                  </span>
                </div>
                <div>
                  <p className="font-display text-base font-bold text-white">
                    Searching for Rival...
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Matching skill &amp; preparing secret word
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMatchStatus('idle')}
                  className="touch-key rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
              </div>
            )}

            {matchStatus === 'found' && matchedOpponent && (
              <div className="flex w-full flex-col items-center gap-4 animate-fade-up">
                <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                  Match Found!
                </span>

                <div className="flex w-full max-w-sm items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                  <div className="text-left">
                    <div className="text-xs text-slate-400">You</div>
                    <div className="font-display text-sm font-bold text-white">
                      {player1Name || 'Player 1'}
                    </div>
                  </div>
                  <div className="font-display text-sm font-bold text-amber-400">VS</div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">
                      {matchedOpponent.avatar} {matchedOpponent.rank}
                    </div>
                    <div className="font-display text-sm font-bold text-white">
                      {matchedOpponent.name}
                    </div>
                    <div className="text-[11px] text-emerald-400">
                      Win {matchedOpponent.winRate} · {matchedOpponent.streak}🔥
                    </div>
                  </div>
                </div>

                <div className="flex w-full max-w-sm gap-2">
                  <button
                    type="button"
                    onClick={() => setMatchStatus('searching')}
                    className="touch-key flex-1 rounded-xl border border-slate-700 bg-slate-800 py-3 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                  >
                    Re-roll
                  </button>
                  <button
                    type="button"
                    onClick={handleStartRandomMatch}
                    className="touch-key flex-[2] rounded-xl bg-emerald-600 py-3 font-display text-sm font-bold text-white hover:bg-emerald-500 active:scale-[0.98]"
                  >
                    Enter Duel
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
