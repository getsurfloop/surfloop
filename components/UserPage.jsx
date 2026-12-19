"use client";
import Link from "next/link";
import Card from "./Card";
import { RatingLine, Stars } from "./Stars";
import { useApp } from "./Providers";

export default function UserPage({ profile, rating, listings, reviews }){
  const { t, loc, user, nAds } = useApp();
  const name = profile.name || t("Utilizador");
  const since = new Date(profile.created_at).toLocaleDateString(loc, { month: "long", year: "numeric" });
  const me = user && user.id === profile.id;
  return (
    <div className="page">
      <Link className="back" href="/">{t("‹ Voltar aos anúncios")}</Link>
      <div className="profile userhead">
        <div className="avatar">{name[0].toUpperCase()}</div>
        <div className="grow seller-info">
          <strong>{name}</strong>
          <RatingLine rating={rating} />
          <span className="hint">{t("No Surfloop desde")} {since}</span>
        </div>
      </div>
      {!me && <p className="hint">{t("Para avaliar, abre a conversa que tiveste com esta pessoa no Chat e toca em \"Avaliar\".")}</p>}

      <h3>{t("Avaliações")}</h3>
      {reviews.length === 0 ? <p className="hint">{t("Ainda ninguém avaliou esta pessoa.")}</p> : (
        <div className="list">
          {reviews.map(r => (
            <div key={r.id} className="row-item review">
              <span className="grow">
                <span className="review-head"><Stars value={r.stars} /> <b>{r.rater || t("Utilizador")}</b> <small style={{ display: "inline" }}>· {new Date(r.updated_at).toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric" })}</small></span>
                {r.comentario && <span className="review-text">{r.comentario}</span>}
              </span>
            </div>
          ))}
        </div>
      )}

      <h3>{t("À venda")} <span className="hint">({nAds(listings.length)})</span></h3>
      {listings.length === 0 ? <p className="hint">{t("Não tem anúncios à venda neste momento.")}</p> : (
        <div className="grid">{listings.map(it => <Card key={it.id} it={it} />)}</div>
      )}
    </div>
  );
}
