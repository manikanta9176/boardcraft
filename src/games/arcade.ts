import { GameId, Player } from '../types/game';
import { ChessState, createChessState } from './chess';

export type ArcadeGameId = '2048' | 'minesweeper' | 'word-guess' | 'sliding-puzzle' | 'lights-out' | 'memory-match' | 'chess';
type ArcadeBase = { turn: Player; winner: Player | 'draw' | null };

export type Tile2048State = ArcadeBase & {
  gameId: '2048';
  board: number[][];
  score: number;
  best: number;
  reached2048: boolean;
  over: boolean;
};

export type MineTile = { mine: boolean; adjacent: number; revealed: boolean; flagged: boolean };
export type MinesweeperState = ArcadeBase & {
  gameId: 'minesweeper';
  board: MineTile[][];
  mineCount: number;
  flags: number;
  status: 'playing' | 'won' | 'lost';
};

export type WordGuessState = ArcadeBase & {
  gameId: 'word-guess';
  target: string;
  guesses: string[];
  current: string;
  status: 'playing' | 'won' | 'lost';
};

export type SlidingPuzzleState = ArcadeBase & {
  gameId: 'sliding-puzzle';
  board: number[][];
  moves: number;
  status: 'playing' | 'won';
};

export type LightsOutState = ArcadeBase & {
  gameId: 'lights-out';
  board: boolean[][];
  moves: number;
  status: 'playing' | 'won';
};

export type MemoryMatchState = ArcadeBase & {
  gameId: 'memory-match';
  cards: number[];
  revealed: number[];
  matched: number[];
  moves: number;
  status: 'playing' | 'won';
};

export type ArcadeState = Tile2048State | MinesweeperState | WordGuessState | SlidingPuzzleState | LightsOutState | MemoryMatchState | ChessState;
export type Move2048 = 'up' | 'right' | 'down' | 'left';

const FOUR = 4;
const SLIDE_SIZE = 4;
const LIGHTS_SIZE = 5;
const MINE_ROWS = 9;
const MINE_COLUMNS = 9;
const MINE_COUNT = 10;
const BEST_SCORE_KEY = 'playdeck:2048-best:v1';
const WORDS = [
  'ABOUT', 'ABOVE', 'ACTOR', 'ACUTE', 'ADMIT', 'ADOPT', 'ADULT', 'AFTER', 'AGAIN', 'AGENT',
  'AGREE', 'AHEAD', 'ALARM', 'ALBUM', 'ALERT', 'ALIKE', 'ALIVE', 'ALLOW', 'ALONE', 'ALONG',
  'ALTER', 'AMONG', 'ANGER', 'ANGLE', 'ANGRY', 'APART', 'APPLE', 'APPLY', 'ARENA', 'ARGUE',
  'ARISE', 'ARRAY', 'ASIDE', 'ASSET', 'AUDIO', 'AVOID', 'AWAKE', 'AWARD', 'AWARE', 'BADLY',
  'BAKER', 'BASES', 'BASIC', 'BASIS', 'BEACH', 'BEGAN', 'BEGIN', 'BEING', 'BELOW', 'BENCH',
  'BIRTH', 'BLACK', 'BLAME', 'BLANK', 'BLIND', 'BLOCK', 'BLOOD', 'BOARD', 'BOOST', 'BRAIN',
  'BRAVE', 'BREAD', 'BREAK', 'BREED', 'BRICK', 'BRIEF', 'BRING', 'BROAD', 'BROKE', 'BROWN',
  'BUILD', 'BUILT', 'BUYER', 'CABLE', 'CARRY', 'CATCH', 'CAUSE', 'CHAIN', 'CHAIR', 'CHART',
  'CHASE', 'CHEAP', 'CHECK', 'CHEER', 'CHEST', 'CHIEF', 'CHILD', 'CHINA', 'CHOSE', 'CIVIL',
  'CLAIM', 'CLASS', 'CLEAN', 'CLEAR', 'CLICK', 'CLOCK', 'CLOSE', 'COACH', 'COAST', 'COULD',
  'COUNT', 'COURT', 'COVER', 'CRAFT', 'CRASH', 'CRAZY', 'CREAM', 'CRIME', 'CROSS', 'CROWD',
  'CROWN', 'CURVE', 'CYCLE', 'DAILY', 'DANCE', 'DATED', 'DEALT', 'DEATH', 'DEBUT', 'DELAY',
  'DEPTH', 'DOING', 'DOUBT', 'DOZEN', 'DRAFT', 'DRAMA', 'DREAM', 'DRESS', 'DRINK', 'DRIVE',
  'DROVE', 'DYING', 'EAGER', 'EARLY', 'EARTH', 'EIGHT', 'ELITE', 'EMPTY', 'ENEMY', 'ENJOY',
  'ENTER', 'ENTRY', 'EQUAL', 'ERROR', 'EVENT', 'EVERY', 'EXACT', 'EXIST', 'EXTRA', 'FAITH',
  'FALSE', 'FAULT', 'FIBER', 'FIELD', 'FIFTH', 'FIFTY', 'FIGHT', 'FINAL', 'FIRST', 'FIXED',
  'FLASH', 'FLEET', 'FLOOR', 'FOCUS', 'FORCE', 'FORTH', 'FORTY', 'FOUND', 'FRAME', 'FRESH',
  'FRONT', 'FRUIT', 'FULLY', 'FUNNY', 'GIANT', 'GIVEN', 'GLASS', 'GLOBE', 'GOING', 'GRACE',
  'GRADE', 'GRAND', 'GRANT', 'GRASS', 'GREAT', 'GREEN', 'GROSS', 'GROUP', 'GROWN', 'GUARD',
  'GUESS', 'GUEST', 'GUIDE', 'HAPPY', 'HEART', 'HEAVY', 'HENCE', 'HORSE', 'HOTEL', 'HOUSE',
  'HUMAN', 'IDEAL', 'IMAGE', 'INDEX', 'INNER', 'INPUT', 'ISSUE', 'JOINT', 'JUDGE', 'KNOWN',
  'LABEL', 'LARGE', 'LASER', 'LATER', 'LAUGH', 'LAYER', 'LEARN', 'LEASE', 'LEAVE', 'LEGAL',
  'LEVEL', 'LIGHT', 'LIMIT', 'LOCAL', 'LOGIC', 'LOOSE', 'LOWER', 'LUCKY', 'LUNCH', 'MAJOR',
  'MAKER', 'MARCH', 'MATCH', 'MAYOR', 'MEANT', 'MEDIA', 'METAL', 'MIGHT', 'MINOR', 'MINUS',
  'MIXED', 'MODEL', 'MONEY', 'MONTH', 'MORAL', 'MOTOR', 'MOUNT', 'MOUSE', 'MOUTH', 'MOVIE',
  'MUSIC', 'NEEDS', 'NEVER', 'NEWLY', 'NIGHT', 'NOISE', 'NORTH', 'NOTED', 'NOVEL', 'NURSE',
  'OCCUR', 'OCEAN', 'OFFER', 'OFTEN', 'ORDER', 'OTHER', 'OUGHT', 'PAINT', 'PANEL', 'PAPER',
  'PARTY', 'PEACE', 'PHASE', 'PHONE', 'PHOTO', 'PIECE', 'PILOT', 'PITCH', 'PLACE', 'PLAIN',
  'PLANE', 'PLANT', 'PLATE', 'POINT', 'POUND', 'POWER', 'PRESS', 'PRICE', 'PRIDE', 'PRIME',
  'PRINT', 'PRIOR', 'PRIZE', 'PROOF', 'PROUD', 'PROVE', 'QUEEN', 'QUICK', 'QUIET', 'QUITE',
  'RADIO', 'RAISE', 'RANGE', 'RAPID', 'RATIO', 'REACH', 'REACT', 'READY', 'REFER', 'RIGHT',
  'RIVAL', 'RIVER', 'ROUGH', 'ROUND', 'ROUTE', 'ROYAL', 'RURAL', 'SCALE', 'SCENE', 'SCOPE',
  'SCORE', 'SENSE', 'SERVE', 'SEVEN', 'SHALL', 'SHAPE', 'SHARE', 'SHARP', 'SHEET', 'SHELF',
  'SHELL', 'SHIFT', 'SHIRT', 'SHOCK', 'SHOOT', 'SHORT', 'SHOWN', 'SIGHT', 'SINCE', 'SIXTH',
  'SKILL', 'SLEEP', 'SMALL', 'SMART', 'SMILE', 'SOLID', 'SOLVE', 'SORRY', 'SOUND', 'SOUTH',
  'SPACE', 'SPARE', 'SPEAK', 'SPEED', 'SPEND', 'SPENT', 'SPLIT', 'SPOKE', 'SPORT', 'STAFF',
  'STAGE', 'STAKE', 'STAND', 'START', 'STATE', 'STEAM', 'STEEL', 'STICK', 'STILL', 'STOCK',
  'STONE', 'STOOD', 'STORE', 'STORM', 'STORY', 'STRIP', 'STUCK', 'STUDY', 'STUFF', 'STYLE',
  'SUGAR', 'SUITE', 'SUPER', 'SWEET', 'TABLE', 'TAKEN', 'TASTE', 'TEACH', 'TEETH', 'THANK',
  'THEIR', 'THEME', 'THERE', 'THESE', 'THICK', 'THING', 'THINK', 'THIRD', 'THOSE', 'THREE',
  'THROW', 'TIGHT', 'TIMES', 'TITLE', 'TODAY', 'TOPIC', 'TOTAL', 'TOUCH', 'TOUGH', 'TOWER',
  'TRACK', 'TRADE', 'TRAIN', 'TREAT', 'TREND', 'TRIAL', 'TRIED', 'TRUCK', 'TRULY', 'TRUST',
  'TRUTH', 'TWICE', 'UNDER', 'UNION', 'UNITY', 'UNTIL', 'UPPER', 'UPSET', 'URBAN', 'USAGE',
  'USUAL', 'VALID', 'VALUE', 'VIDEO', 'VIRUS', 'VISIT', 'VITAL', 'VOICE', 'WASTE', 'WATCH',
  'WATER', 'WHEEL', 'WHERE', 'WHICH', 'WHILE', 'WHITE', 'WHOLE', 'WHOSE', 'WOMAN', 'WOMEN',
  'WORLD', 'WORRY', 'WORSE', 'WORST', 'WORTH', 'WOULD', 'WRITE', 'WRONG', 'WROTE', 'YIELD',
  'YOUNG', 'YOUTH', 'ZEBRA',
];

function spawnTile(board: number[][]): number[][] {
  const empty: [number, number][] = [];
  board.forEach((row, r) => row.forEach((value, c) => { if (value === 0) empty.push([r, c]); }));
  if (!empty.length) return board;
  const [row, col] = empty[Math.floor(Math.random() * empty.length)];
  const next = board.map((line) => [...line]);
  next[row][col] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function canMove2048(board: number[][]): boolean {
  for (let row = 0; row < FOUR; row++) {
    for (let col = 0; col < FOUR; col++) {
      if (board[row][col] === 0) return true;
      if (col < FOUR - 1 && board[row][col] === board[row][col + 1]) return true;
      if (row < FOUR - 1 && board[row][col] === board[row + 1][col]) return true;
    }
  }
  return false;
}

function toggleLightsBoard(board: boolean[][], row: number, col: number): boolean[][] {
  const next = board.map((line) => [...line]);
  const offsets: [number, number][] = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dy, dx] of offsets) {
    const y = row + dy;
    const x = col + dx;
    if (y >= 0 && y < LIGHTS_SIZE && x >= 0 && x < LIGHTS_SIZE) next[y][x] = !next[y][x];
  }
  return next;
}

export function createSlidingPuzzleState(): SlidingPuzzleState {
  const board = Array.from({ length: SLIDE_SIZE }, (_, row) =>
    Array.from({ length: SLIDE_SIZE }, (_, col) => row * SLIDE_SIZE + col === SLIDE_SIZE * SLIDE_SIZE - 1 ? 0 : row * SLIDE_SIZE + col + 1),
  );
  let blank = SLIDE_SIZE * SLIDE_SIZE - 1;
  let previousBlank = -1;

  // Shuffle with legal moves from the solved board, so every puzzle is solvable.
  for (let move = 0; move < 100; move++) {
    const row = Math.floor(blank / SLIDE_SIZE);
    const col = blank % SLIDE_SIZE;
    const neighbors: number[] = [];
    if (row > 0) neighbors.push(blank - SLIDE_SIZE);
    if (row < SLIDE_SIZE - 1) neighbors.push(blank + SLIDE_SIZE);
    if (col > 0) neighbors.push(blank - 1);
    if (col < SLIDE_SIZE - 1) neighbors.push(blank + 1);
    const choices = neighbors.filter((index) => index !== previousBlank);
    const nextBlank = choices[Math.floor(Math.random() * choices.length)] ?? neighbors[0];
    const nextRow = Math.floor(nextBlank / SLIDE_SIZE);
    const nextCol = nextBlank % SLIDE_SIZE;
    [board[row][col], board[nextRow][nextCol]] = [board[nextRow][nextCol], board[row][col]];
    previousBlank = blank;
    blank = nextBlank;
  }

  const tiles = board.flat();
  if (tiles.every((tile, index) => tile === (index === tiles.length - 1 ? 0 : index + 1))) {
    [board[3][2], board[3][3]] = [board[3][3], board[3][2]];
  }
  return { gameId: 'sliding-puzzle', board, moves: 0, status: 'playing', turn: 1, winner: null };
}

export function createLightsOutState(): LightsOutState {
  let board = Array.from({ length: LIGHTS_SIZE }, () => Array<boolean>(LIGHTS_SIZE).fill(false));
  // Build the layout with legal presses, which guarantees a solution.
  for (let move = 0; move < 18; move++) {
    board = toggleLightsBoard(board, Math.floor(Math.random() * LIGHTS_SIZE), Math.floor(Math.random() * LIGHTS_SIZE));
  }
  if (board.flat().every((light) => !light)) board = toggleLightsBoard(board, 2, 2);
  return { gameId: 'lights-out', board, moves: 0, status: 'playing', turn: 1, winner: null };
}
export function createMemoryMatchState(): MemoryMatchState {
  const cards = Array.from({ length: 16 }, (_, index) => Math.floor(index / 2));
  for (let index = cards.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [cards[index], cards[swap]] = [cards[swap], cards[index]];
  }
  return { gameId: 'memory-match', cards, revealed: [], matched: [], moves: 0, status: 'playing', turn: 1, winner: null };
}
export function createArcadeState(gameId: GameId): ArcadeState {
  if (gameId === '2048') {
    const empty = Array.from({ length: FOUR }, () => Array<number>(FOUR).fill(0));
    return { gameId: '2048', board: spawnTile(spawnTile(empty)), score: 0, best: load2048BestScore(), reached2048: false, over: false, turn: 1, winner: null };
  }
  if (gameId === 'minesweeper') {
    const positions = Array.from({ length: MINE_ROWS * MINE_COLUMNS }, (_, index) => index);
    for (let index = positions.length - 1; index > 0; index--) {
      const swap = Math.floor(Math.random() * (index + 1));
      [positions[index], positions[swap]] = [positions[swap], positions[index]];
    }
    const mined = new Set(positions.slice(0, MINE_COUNT));
    const board = Array.from({ length: MINE_ROWS }, (_, row) => Array.from({ length: MINE_COLUMNS }, (_, col) => {
      const mine = mined.has(row * MINE_COLUMNS + col);
      let adjacent = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (dy === 0 && dx === 0) continue;
        const y = row + dy;
        const x = col + dx;
        if (y >= 0 && y < MINE_ROWS && x >= 0 && x < MINE_COLUMNS && mined.has(y * MINE_COLUMNS + x)) adjacent++;
      }
      return { mine, adjacent, revealed: false, flagged: false };
    }));
    return { gameId: 'minesweeper', board, mineCount: MINE_COUNT, flags: 0, status: 'playing', turn: 1, winner: null };
  }
  if (gameId === 'word-guess') {
    const now = new Date();
    const day = Math.floor(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) / 86_400_000);
    const index = ((day % WORDS.length) + WORDS.length) % WORDS.length;
    return { gameId: 'word-guess', target: WORDS[index], guesses: [], current: '', status: 'playing', turn: 1, winner: null };
  }
  if (gameId === 'sliding-puzzle') return createSlidingPuzzleState();
  if (gameId === 'lights-out') return createLightsOutState();
  if (gameId === 'memory-match') return createMemoryMatchState();
  if (gameId === 'chess') return createChessState();
  throw new Error(`Unsupported arcade game: ${gameId}`);
}

export function load2048BestScore(): number {
  try {
    const score = Number(window.localStorage.getItem(BEST_SCORE_KEY));
    return Number.isFinite(score) && score > 0 ? Math.floor(score) : 0;
  } catch {
    return 0;
  }
}

export function save2048BestScore(score: number): void {
  try {
    if (Number.isFinite(score) && score >= 0) window.localStorage.setItem(BEST_SCORE_KEY, String(Math.floor(score)));
  } catch {
    // Keep the game playable when browser storage is unavailable.
  }
}

export function move2048(state: Tile2048State, direction: Move2048): Tile2048State {
  if (state.over) return state;
  const next = state.board.map((row) => [...row]);
  let gained = 0;
  for (let lineIndex = 0; lineIndex < FOUR; lineIndex++) {
    const coords: [number, number][] = Array.from({ length: FOUR }, (_, offset) => {
      const fromStart = direction === 'left' || direction === 'up';
      const index = fromStart ? offset : FOUR - 1 - offset;
      return direction === 'left' || direction === 'right' ? [lineIndex, index] : [index, lineIndex];
    });
    const values = coords.map(([row, col]) => state.board[row][col]).filter((value) => value > 0);
    const merged: number[] = [];
    for (let index = 0; index < values.length; index++) {
      if (values[index] === values[index + 1]) {
        const value = values[index] * 2;
        merged.push(value);
        gained += value;
        index++;
      } else merged.push(values[index]);
    }
    while (merged.length < FOUR) merged.push(0);
    coords.forEach(([row, col], index) => { next[row][col] = merged[index]; });
  }

  if (next.every((row, index) => row.every((value, col) => value === state.board[index][col]))) return state;
  const board = spawnTile(next);
  const reached2048 = state.reached2048 || board.some((row) => row.includes(2048));
  return { ...state, board, score: state.score + gained, best: Math.max(state.best, state.score + gained), reached2048, over: !canMove2048(board) };
}

function withMines(board: MineTile[][]): MineTile[][] {
  return board.map((line, row) => line.map((tile, col) => {
    if (tile.mine) return tile;
    let adjacent = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (dy === 0 && dx === 0) continue;
      const y = row + dy;
      const x = col + dx;
      if (y >= 0 && y < MINE_ROWS && x >= 0 && x < MINE_COLUMNS && board[y][x].mine) adjacent++;
    }
    return { ...tile, adjacent };
  }));
}

export function toggleMineFlag(state: MinesweeperState, row: number, col: number): MinesweeperState {
  const tile = state.board[row]?.[col];
  if (state.status !== 'playing' || !tile || tile.revealed || (!tile.flagged && state.flags >= state.mineCount)) return state;
  const board = state.board.map((line) => line.map((item) => ({ ...item })));
  board[row][col].flagged = !tile.flagged;
  const flags = state.flags + (tile.flagged ? -1 : 1);
  return { ...state, board, flags, status: state.status };
}

export function revealMineTile(state: MinesweeperState, row: number, col: number): MinesweeperState {
  const target = state.board[row]?.[col];
  if (state.status !== 'playing' || !target || target.revealed || target.flagged) return state;
  let board = state.board.map((line) => line.map((tile) => ({ ...tile })));
  if (target.mine && !board.some((line) => line.some((tile) => tile.revealed))) {
    const spare = board.flatMap((line, r) => line.map((tile, c) => ({ tile, r, c })))
      .find(({ tile, r: y, c: x }) => !tile.mine && (y !== row || x !== col));
    if (spare) {
      board[row][col].mine = false;
      board[spare.r][spare.c].mine = true;
      board = withMines(board);
    }
  }
  if (board[row][col].mine) {
    board = board.map((line) => line.map((tile) => ({ ...tile, revealed: tile.revealed || tile.mine })));
    return { ...state, board, status: 'lost' };
  }

  const queue: [number, number][] = [[row, col]];
  const visited = new Set<string>();
  while (queue.length) {
    const [y, x] = queue.shift()!;
    const key = `${y}:${x}`;
    if (visited.has(key) || y < 0 || y >= MINE_ROWS || x < 0 || x >= MINE_COLUMNS) continue;
    visited.add(key);
    const tile = board[y][x];
    if (tile.mine || tile.flagged || tile.revealed) continue;
    tile.revealed = true;
    if (tile.adjacent === 0) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (dy !== 0 || dx !== 0) queue.push([y + dy, x + dx]);
      }
    }
  }
  const safeRevealed = board.flat().filter((tile) => tile.revealed && !tile.mine).length;
  const status = safeRevealed === MINE_ROWS * MINE_COLUMNS - state.mineCount ? 'won' : 'playing';
  return { ...state, board, status };
}

export function typeWordLetter(state: WordGuessState, letter: string): WordGuessState {
  if (state.status !== 'playing' || !/^[A-Z]$/.test(letter) || state.current.length >= 5) return state;
  return { ...state, current: state.current + letter };
}

export function removeWordLetter(state: WordGuessState): WordGuessState {
  if (state.status !== 'playing' || !state.current) return state;
  return { ...state, current: state.current.slice(0, -1) };
}

export function submitWordGuess(state: WordGuessState): WordGuessState {
  if (state.status !== 'playing' || state.current.length !== 5) return state;
  const guesses = [...state.guesses, state.current];
  const status = state.current === state.target ? 'won' : guesses.length >= 6 ? 'lost' : 'playing';
  return { ...state, guesses, current: '', status };
}

export function gradeWordGuess(guess: string, target: string): ('correct' | 'present' | 'absent')[] {
  const result: ('correct' | 'present' | 'absent')[] = Array(5).fill('absent');
  const remaining = target.split('');
  for (let index = 0; index < 5; index++) {
    if (guess[index] === target[index]) {
      result[index] = 'correct';
      remaining[index] = '';
    }
  }
  for (let index = 0; index < 5; index++) {
    if (result[index] === 'correct') continue;
    const found = remaining.indexOf(guess[index]);
    if (found !== -1) {
      result[index] = 'present';
      remaining[found] = '';
    }
  }
  return result;
}

export function slidePuzzleTile(state: SlidingPuzzleState, row: number, col: number): SlidingPuzzleState {
  if (state.status !== 'playing' || !Number.isInteger(row) || !Number.isInteger(col) ||
    row < 0 || row >= SLIDE_SIZE || col < 0 || col >= SLIDE_SIZE) return state;
  const blank = state.board.flat().indexOf(0);
  const blankRow = Math.floor(blank / SLIDE_SIZE);
  const blankCol = blank % SLIDE_SIZE;
  if (Math.abs(row - blankRow) + Math.abs(col - blankCol) !== 1) return state;

  const board = state.board.map((line) => [...line]);
  [board[row][col], board[blankRow][blankCol]] = [board[blankRow][blankCol], board[row][col]];
  const moves = state.moves + 1;
  const solved = board.flat().every((tile, index) => tile === (index === SLIDE_SIZE * SLIDE_SIZE - 1 ? 0 : index + 1));
  return { ...state, board, moves, status: solved ? 'won' : 'playing', winner: solved ? 1 : null };
}

export function toggleLightsOutTile(state: LightsOutState, row: number, col: number): LightsOutState {
  if (state.status !== 'playing' || !Number.isInteger(row) || !Number.isInteger(col) ||
    row < 0 || row >= LIGHTS_SIZE || col < 0 || col >= LIGHTS_SIZE) return state;
  const board = toggleLightsBoard(state.board, row, col);
  const won = board.flat().every((light) => !light);
  return { ...state, board, moves: state.moves + 1, status: won ? 'won' : 'playing', winner: won ? 1 : null };
}
export function revealMemoryCard(state: MemoryMatchState, index: number): MemoryMatchState {
  if (state.status !== 'playing' || !Number.isInteger(index) || index < 0 || index >= state.cards.length ||
    state.revealed.length >= 2 || state.revealed.includes(index) || state.matched.includes(index)) return state;
  const revealed = [...state.revealed, index];
  if (revealed.length < 2) return { ...state, revealed };

  const moves = state.moves + 1;
  const [first, second] = revealed;
  if (state.cards[first] === state.cards[second]) {
    const matched = [...state.matched, first, second];
    const won = matched.length === state.cards.length;
    return { ...state, revealed: [], matched, moves, status: won ? 'won' : 'playing', winner: won ? 1 : null };
  }
  return { ...state, revealed, moves };
}

export function hideMemoryMismatch(state: MemoryMatchState): MemoryMatchState {
  if (state.revealed.length !== 2 || state.cards[state.revealed[0]] === state.cards[state.revealed[1]]) return state;
  return { ...state, revealed: [] };
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function isNumber(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}
function isPair(value: unknown, size: number): value is number[] {
  return Array.isArray(value) && value.length === size && value.every((item) => isNumber(item));
}

export function isValidArcadeState(value: unknown): value is ArcadeState {
  if (!isRecord(value) || (value.turn !== 1 && value.turn !== 2) ||
    !(value.winner === null || value.winner === 1 || value.winner === 2 || value.winner === 'draw')) return false;
  switch (value.gameId) {
    case '2048':
      return Array.isArray(value.board) && value.board.length === 4 && value.board.every((row) => Array.isArray(row) && row.length === 4 && row.every((cell) => isNumber(cell) && (cell === 0 || (cell & (cell - 1)) === 0))) &&
        isNumber(value.score) && isNumber(value.best, value.score) && typeof value.reached2048 === 'boolean' && typeof value.over === 'boolean';
    case 'minesweeper':
      return Array.isArray(value.board) && value.board.length === 9 && value.board.every((row) => Array.isArray(row) && row.length === 9 && row.every((tile) => isRecord(tile) && typeof tile.mine === 'boolean' && isNumber(tile.adjacent, 0, 8) && typeof tile.revealed === 'boolean' && typeof tile.flagged === 'boolean')) &&
        value.mineCount === 10 && isNumber(value.flags, 0, 10) && ['playing', 'won', 'lost'].includes(String(value.status));
    case 'word-guess':
      return typeof value.target === 'string' && /^[A-Z]{5}$/.test(value.target) && Array.isArray(value.guesses) && value.guesses.length <= 6 && value.guesses.every((word) => typeof word === 'string' && /^[A-Z]{5}$/.test(word)) &&
        typeof value.current === 'string' && /^[A-Z]{0,5}$/.test(value.current) && ['playing', 'won', 'lost'].includes(String(value.status));
    case 'sliding-puzzle': {
      if (!Array.isArray(value.board) || value.board.length !== SLIDE_SIZE ||
        !value.board.every((row) => Array.isArray(row) && row.length === SLIDE_SIZE)) return false;
      const tiles = (value.board as number[][]).flat();
      const solved = tiles.every((tile, index) => tile === (index === tiles.length - 1 ? 0 : index + 1));
      return tiles.every((tile) => isNumber(tile, 0, 15)) && new Set(tiles).size === 16 &&
        isNumber(value.moves) && ['playing', 'won'].includes(String(value.status)) &&
        (value.status === 'won' ? value.winner === 1 && solved : value.winner === null);
    }
    case 'lights-out': {
      if (!Array.isArray(value.board) || value.board.length !== LIGHTS_SIZE ||
        !value.board.every((row) => Array.isArray(row) && row.length === LIGHTS_SIZE && row.every((light) => typeof light === 'boolean'))) return false;
      const allOff = (value.board as boolean[][]).flat().every((light) => !light);
      return isNumber(value.moves) && ['playing', 'won'].includes(String(value.status)) &&
        (value.status === 'won' ? value.winner === 1 && allOff : value.winner === null);
    }
    case 'memory-match': {
      if (!Array.isArray(value.cards) || value.cards.length !== 16 || !value.cards.every((card) => isNumber(card, 0, 7)) ||
        !Array.isArray(value.revealed) || !Array.isArray(value.matched)) return false;
      const cards = value.cards as number[];
      const revealed = value.revealed as number[];
      const matched = value.matched as number[];
      if (Array.from({ length: 8 }, (_, face) => cards.filter((card) => card === face).length).some((count) => count !== 2) ||
        revealed.length > 2 || matched.length > 16 || matched.length % 2 !== 0 ||
        !revealed.every((index) => isNumber(index, 0, 15)) || !matched.every((index) => isNumber(index, 0, 15)) ||
        new Set(revealed).size !== revealed.length || new Set(matched).size !== matched.length ||
        revealed.some((index) => matched.includes(index)) ||
        (revealed.length === 2 && cards[revealed[0]] === cards[revealed[1]])) return false;
      for (let index = 0; index < matched.length; index += 2) {
        if (cards[matched[index]] !== cards[matched[index + 1]]) return false;
      }
      const won = matched.length === cards.length;
      return isNumber(value.moves) && ['playing', 'won'].includes(String(value.status)) &&
        (value.status === 'won' ? won && value.winner === 1 && revealed.length === 0 : !won && value.winner === null);
    }
    case 'chess':
      return Array.isArray(value.board) && value.board.length === 8 && value.board.every((row) => Array.isArray(row) && row.length === 8 && row.every((piece) => piece === null || (isRecord(piece) && (piece.player === 1 || piece.player === 2) && ['king', 'queen', 'rook', 'bishop', 'knight', 'pawn'].includes(String(piece.kind))))) &&
        ['playing', 'check', 'checkmate', 'stalemate'].includes(String(value.status)) && isRecord(value.castling) && isRecord(value.castling[1]) && isRecord(value.castling[2]) && isPairOrNull(value.enPassant) && (value.lastMove === null || isRecord(value.lastMove));
    default:
      return false;
  }
}

function isPairOrNull(value: unknown): value is number[] | null {
  return value === null || isPair(value, 2);
}
