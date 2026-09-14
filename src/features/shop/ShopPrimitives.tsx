import { useCallback, useEffect, useRef } from "react";
import type { MouseEvent, PointerEvent } from "react";
import { ShoppingBag } from "lucide-react";
import { formatAmount } from "../../lib/collectibles.js";

const HOLD_REPEAT_DELAY_MS = 350;
const HOLD_REPEAT_INTERVAL_MS = 75;

function useHoldRepeat(onRepeat: () => void) {
  const timeoutRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);
  const repeatingRef = useRef(false);
  const repeatRef = useRef(onRepeat);
  repeatRef.current = onRepeat;

  const clearTimers = useCallback(() => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    timeoutRef.current = null;
    intervalRef.current = null;
  }, []);

  useEffect(() => {
    const stop = () => {
      clearTimers();
      repeatingRef.current = false;
    };
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("blur", stop);
      clearTimers();
    };
  }, [clearTimers]);

  const start = useCallback((event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    clearTimers();
    repeatingRef.current = false;
    timeoutRef.current = window.setTimeout(() => {
      repeatingRef.current = true;
      repeatRef.current();
      intervalRef.current = window.setInterval(() => repeatRef.current(), HOLD_REPEAT_INTERVAL_MS);
    }, HOLD_REPEAT_DELAY_MS);
  }, [clearTimers]);

  const stop = useCallback(() => clearTimers(), [clearTimers]);
  const cancel = useCallback(() => {
    clearTimers();
    repeatingRef.current = false;
  }, [clearTimers]);
  const click = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    if (repeatingRef.current) {
      repeatingRef.current = false;
      event.preventDefault();
      return;
    }
    repeatRef.current();
  }, []);

  return {
    onPointerDown: start,
    onPointerUp: stop,
    onPointerCancel: cancel,
    onPointerLeave: cancel,
    onBlur: cancel,
    onClick: click,
  };
}

export function ShopProgressBar({ current, projected = current, goal, type, showCompletion = false }: { current: bigint; projected?: bigint; goal: bigint; type: "Shards" | "Relics"; showCompletion?: boolean }) {
  const complete = showCompletion && goal > 0n && current >= goal;
  const pct = goal > 0n ? Number((current * 100n) / goal) : 100;
  const clamped = Math.max(0, Math.min(100, pct));
  const projectedPct = goal > 0n ? Number(((projected > goal ? goal : projected) * 100n) / goal) : 100;
  const projectedClamped = Math.max(clamped, Math.min(100, projectedPct));
  return (
    <div className={`shard-progress ${complete ? "complete" : ""}`.trim()} role="progressbar" aria-label={`${type} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={clamped} aria-valuetext={`${formatAmount(current)} / ${formatAmount(goal)} ${type.toLocaleLowerCase()}${projectedClamped > clamped ? `, ${formatAmount(projected)} projected` : ""}${complete ? ", complete" : ""}`}>
      <div className="xp-bar"><i className="shop-progress-projected" style={{ left: `${clamped}%`, width: `${projectedClamped - clamped}%` }} /><span style={{ width: `${clamped}%` }} /></div>
      <p>{formatAmount(current)} / {formatAmount(goal)} {type}</p>
    </div>
  );
}

export function ShopEmptyState({ hasAuthoredEntries }: { hasAuthoredEntries: boolean }) {
  return <div className="shop-empty"><ShoppingBag size={34} /><h2>{hasAuthoredEntries ? "No shop entries match" : "No offers available yet"}</h2><p>{hasAuthoredEntries ? "Try a different name or collectible ID." : "Active offers authored in Content Studio will appear here."}</p></div>;
}

export function ShopQuantityControl({ label, quantity, max, disabled = false, onChange, onClick }: { label: string; quantity: number; max: number; disabled?: boolean; onChange: (quantity: number) => void; onClick?: (event: MouseEvent<HTMLDivElement>) => void }) {
  const safeMax = Math.max(1, Math.min(99, Math.trunc(max)));
  const decrease = useHoldRepeat(useCallback(() => onChange(Math.max(1, quantity - 1)), [onChange, quantity]));
  const increase = useHoldRepeat(useCallback(() => onChange(Math.min(safeMax, quantity + 1)), [onChange, quantity, safeMax]));
  return <div className="shop-quantity-control" onClick={onClick}>
    <button type="button" aria-label={`Decrease ${label.toLocaleLowerCase()}`} disabled={disabled || quantity <= 1} {...decrease}>−</button>
    <output className="shop-quantity-input" aria-label={label} aria-live="polite">{quantity}</output>
    <button type="button" aria-label={`Increase ${label.toLocaleLowerCase()}`} disabled={disabled || quantity >= safeMax} {...increase}>+</button>
  </div>;
}
