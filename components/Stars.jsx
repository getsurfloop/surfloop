"use client";
import { useApp } from "./Providers";

const STAR = "M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z";

// Estrelas só para ver (média), ex.: 4,5 / 5 ★★★★☆ (12 avaliações)
export function Stars({ value, size = 16 }){
  const full = Math.round(value || 0);
  return (
    <span className="stars" aria-hidden="true">
      {[1, 2, 3, 4, 5].map(i => <svg key={i} viewBox="0 0 24 24" width={size} height={size} className={i <= full ? "on" : ""}><path d={STAR} /></svg>)}
    </span>
  );
}

export function RatingLine({ rating, empty = true }){
  const { t, loc, nRatings } = useApp();
  if (!rating || !rating.total) return empty ? <span className="rating none">{t("Ainda sem avaliações")}</span> : null;
  const m = Number(rating.media).toLocaleString(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <span className="rating" aria-label={`${m} / 5, ${nRatings(rating.total)}`}>
      <b>{m} / 5</b> <Stars value={rating.media} /> <span className="hint">({nRatings(rating.total)})</span>
    </span>
  );
}

// Estrelas para escolher (1 a 5)
export function StarPicker({ value, onChange }){
  const { t } = useApp();
  return (
    <span className="stars pick" role="radiogroup" aria-label={t("Avaliação")}>
      {[1, 2, 3, 4, 5].map(i => (
        <button key={i} type="button" role="radio" aria-checked={value === i} aria-label={`${i} / 5`} onClick={() => onChange(i)}>
          <svg viewBox="0 0 24 24" width="34" height="34" className={i <= value ? "on" : ""}><path d={STAR} /></svg>
        </button>
      ))}
    </span>
  );
}
