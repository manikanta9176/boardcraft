import React, { useEffect, useMemo, useState } from 'react';
import { ChessState, ChessSquare, applyChessMove, getLegalChessMoves, isChessKingInCheck } from '../games/chess';
import { ThemePalette } from '../types/game';

interface ChessBoardProps {
  state: ChessState;
  theme: ThemePalette;
  disabled?: boolean;
  onChange: (state: ChessState) => void;
}

const PIECE_GLYPHS: Record<string, string> = {
  '1-pawn': '♙', '1-rook': '♖', '1-knight': '♘', '1-bishop': '♗', '1-queen': '♕', '1-king': '♔',
  '2-pawn': '♟', '2-rook': '♜', '2-knight': '♞', '2-bishop': '♝', '2-queen': '♛', '2-king': '♚',
};

export const ChessBoard: React.FC<ChessBoardProps> = ({ state, theme, disabled = false, onChange }) => {
  const [selected, setSelected] = useState<ChessSquare | null>(null);
  const legal = useMemo(() => selected ? getLegalChessMoves(state, selected).map((move) => move.to) : [], [state, selected]);
  useEffect(() => { setSelected(null); }, [state.lastMove]);

  const chooseSquare = (row: number, col: number) => {
    if (disabled || state.winner !== null) return;
    const piece = state.board[row][col];
    const isLegalDestination = legal.some(([r, c]) => r === row && c === col);
    if (selected && isLegalDestination) {
      const next = applyChessMove(state, { from: selected, to: [row, col] });
      if (next !== state) onChange(next);
      setSelected(null);
    } else if (piece?.player === state.turn) {
      setSelected([row, col]);
    } else {
      setSelected(null);
    }
  };

  const status = state.status === 'check'
    ? 'Check — protect your king'
    : state.status === 'checkmate'
      ? 'Checkmate'
      : state.status === 'stalemate'
        ? 'Stalemate — the game is a draw'
        : disabled
          ? 'The computer is thinking…'
          : 'Select a piece, then choose a highlighted square';

  return (
    <section className="w-full max-w-[560px] space-y-4" aria-label="Chess game">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight" style={{ color: theme.textPrimary }}>Chess</h2>
          <p className="mt-0.5 text-xs" role="status" style={{ color: state.status === 'check' ? theme.captureHighlight : theme.textMuted }}>{status}</p>
        </div>
        <span className="shrink-0 rounded-full px-3 py-1.5 text-[10px] font-bold tracking-[.08em]" style={{ backgroundColor: theme.accentSoft, color: theme.accent }}>{disabled ? 'AI THINKING' : 'WHITE AT BOTTOM'}</span>
      </div>

      <div className="rounded-[22px] p-2 sm:p-3" style={{ backgroundColor: theme.bgBoardAlt, border: `1px solid ${theme.border}`, boxShadow: theme.isDark ? '0 18px 48px rgba(0,0,0,.22)' : '0 18px 48px rgba(41,35,27,.12)' }}>
        <div className="grid aspect-square grid-cols-8 overflow-hidden rounded-xl" role="grid" aria-label="Chess board">
          {state.board.flatMap((row, rowIndex) => row.map((piece, colIndex) => {
            const isSelected = selected?.[0] === rowIndex && selected?.[1] === colIndex;
            const isDestination = legal.some(([r, c]) => r === rowIndex && c === colIndex);
            const isLastMove = !!state.lastMove && ([state.lastMove.from, state.lastMove.to].some(([r, c]) => r === rowIndex && c === colIndex));
            const inCheck = piece?.kind === 'king' && isChessKingInCheck(state.board, piece.player);
            const lightSquare = (rowIndex + colIndex) % 2 === 0;
            const label = `${'87654321'[rowIndex]}${'abcdefgh'[colIndex]}${piece ? ` ${piece.player === 1 ? 'White' : 'Black'} ${piece.kind}` : ''}`;
            return (
              <button
                key={`${rowIndex}:${colIndex}`}
                role="gridcell"
                onClick={() => chooseSquare(rowIndex, colIndex)}
                disabled={disabled || state.winner !== null}
                aria-label={label}
                aria-selected={isSelected}
                className="relative grid aspect-square place-items-center text-[clamp(22px,8vw,48px)] leading-none transition-colors focus-visible:z-10 focus-visible:outline focus-visible:outline-2 disabled:cursor-default"
                style={{
                  backgroundColor: isSelected ? theme.validHighlight : inCheck ? `${theme.captureHighlight}88` : isLastMove ? `${theme.validHighlight}40` : lightSquare ? theme.bgSurface : theme.bgBoardAlt,
                  color: piece?.player === 1 ? '#FFFDF5' : '#191A1D',
                  WebkitTextStroke: piece?.player === 1 ? '1.1px #55565B' : '0.65px #F1EEE8',
                  filter: piece?.player === 1
                    ? 'drop-shadow(0 1.5px 1px rgba(0,0,0,.58))'
                    : 'drop-shadow(0 1px 1px rgba(255,255,255,.32))',
                  outlineColor: theme.validHighlight,
                }}
              >
                {piece && <span key={`${rowIndex}:${colIndex}:${piece.player}:${piece.kind}`} className={`${isLastMove && state.lastMove?.to[0] === rowIndex && state.lastMove.to[1] === colIndex ? 'animate-piece-enter ' : ''}${piece.player === state.turn && state.winner === null ? 'coin-turn-active' : ''}`} style={{ '--coin-turn-glow': piece.player === 1 ? theme.p1Glow : theme.p2Glow } as React.CSSProperties} aria-hidden="true">{PIECE_GLYPHS[`${piece.player}-${piece.kind}`]}</span>}
                {isDestination && <span aria-hidden="true" className={`pointer-events-none absolute rounded-full ${piece ? 'inset-[8%] border-[3px]' : 'h-[22%] w-[22%]'}`} style={{ backgroundColor: piece ? 'transparent' : `${theme.validHighlight}A6`, borderColor: theme.validHighlight }} />}
                {colIndex === 0 && <span aria-hidden="true" className="absolute left-1 top-0.5 text-[8px] font-bold opacity-60" style={{ color: lightSquare ? theme.accent : theme.textPrimary }}>{'87654321'[rowIndex]}</span>}
                {rowIndex === 7 && <span aria-hidden="true" className="absolute bottom-0.5 right-1 text-[8px] font-bold opacity-60" style={{ color: lightSquare ? theme.accent : theme.textPrimary }}>{'abcdefgh'[colIndex]}</span>}
              </button>
            );
          }))}
        </div>
      </div>

      <p className="text-center text-[11px]" style={{ color: theme.textMuted }}>Castling, en passant, and automatic queen promotion are supported.</p>
    </section>
  );
};
