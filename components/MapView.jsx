"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { coordsOf, eur, dropPct, medidas, art, placeOf } from "@/lib/catalog";
import { useApp } from "./Providers";
import { Price, PIN } from "./Card";

const PENCIL = <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>;

// Mapa real (OpenStreetMap + Leaflet) com pins de preço e agrupamento.
export default function MapView({ list, hot, onBack, onClearZona, showClear, area, onArea }){
  const el = useRef(null), map = useRef(null), layer = useRef(null), markers = useRef(new Map());
  const [sel, setSel] = useState(null);
  const [drawing, setDrawing] = useState(false);
  const shape = useRef(null), pen = useRef(null);
  const { t, nAds } = useApp();

  useEffect(() => {
    let alive = true;
    (async () => {
      const L = (await import("leaflet")).default;
      const MC = await import("leaflet.markercluster");
      window.L = L; window.MCG = MC.MarkerClusterGroup;
      if (!alive || map.current) return;
      const m = L.map(el.current, { zoomControl: false, attributionControl: true }).setView([39.6, -8.4], 6);
      L.control.zoom({ position: "bottomright" }).addTo(m);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m);
      m.on("click", () => setSel(null));
      map.current = m;
      draw();
      const ro = new ResizeObserver(() => m.invalidateSize());
      ro.observe(el.current);
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function draw(){
    const L = window.L, m = map.current; if (!L || !m) return;
    if (layer.current) m.removeLayer(layer.current);
    markers.current = new Map();
    const g = new window.MCG({
      showCoverageOnHover: false, maxClusterRadius: 48, spiderfyOnMaxZoom: true,
      iconCreateFunction: c => L.divIcon({ className: "lclus", html: `<span class="pclus">${c.getChildCount()}</span>`, iconSize: [0, 0] })
    });
    const pts = [];
    list.forEach(it => {
      const c = coordsOf(it); if (!c) return;
      const ll = [c[1], c[0]]; pts.push(ll);
      const mk = L.marker(ll, { icon: L.divIcon({ className: "lpin", html: `<span class="ppin ${dropPct(it) ? "drop-p" : ""}">${eur(it.preco)}</span>`, iconSize: [0, 0] }), riseOnHover: true });
      mk.on("click", () => setSel(it.id));
      g.addLayer(mk); markers.current.set(it.id, mk);
    });
    g.addTo(m); layer.current = g;
    if (pts.length && !area) m.fitBounds(pts, { padding: [40, 40], maxZoom: 11 });
    showArea();
  }

  // Zona desenhada (como no Idealista)
  function showArea(){
    const L = window.L, m = map.current; if (!L || !m) return;
    if (shape.current) { m.removeLayer(shape.current); shape.current = null; }
    if (area && area.length > 2) shape.current = L.polygon(area.map(([x, y]) => [y, x]), { color: "#22D3D0", weight: 3, fillColor: "#22D3D0", fillOpacity: .12, interactive: false }).addTo(m);
  }
  function startDraw(){
    const m = map.current; if (!m) return;
    setSel(null); setDrawing(true);
    m.dragging.disable(); m.touchZoom.disable(); m.doubleClickZoom.disable(); m.scrollWheelZoom.disable();
  }
  function endDraw(){
    const m = map.current; setDrawing(false);
    if (m) { m.dragging.enable(); m.touchZoom.enable(); m.doubleClickZoom.enable(); m.scrollWheelZoom.enable(); }
  }
  function down(e){
    const L = window.L, m = map.current; if (!m) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const ll = m.containerPointToLatLng(pointOf(e));
    pen.current = { pts: [ll], line: L.polyline([ll], { color: "#22D3D0", weight: 3, interactive: false }).addTo(m) };
  }
  function move(e){
    const p = pen.current, m = map.current; if (!p || !m) return;
    const ll = m.containerPointToLatLng(pointOf(e));
    p.pts.push(ll); p.line.addLatLng(ll);
  }
  function up(){
    const p = pen.current, m = map.current; pen.current = null; if (!p || !m) return;
    m.removeLayer(p.line);
    endDraw();
    if (p.pts.length < 4) return;
    const step = Math.max(1, Math.floor(p.pts.length / 80));
    const poly = p.pts.filter((_, i) => i % step === 0).map(ll => [+ll.lng.toFixed(4), +ll.lat.toFixed(4)]);
    onArea(poly);
  }
  function pointOf(e){ const r = el.current.getBoundingClientRect(); return window.L.point(e.clientX - r.left, e.clientY - r.top); }

  useEffect(() => { showArea(); }, [area]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { draw(); if (sel && !list.some(i => i.id === sel)) setSel(null); }, [list]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    markers.current.forEach((mk, id) => { const e = mk.getElement()?.querySelector(".ppin"); if (e) e.classList.toggle("hot", id === hot || id === sel); });
  }, [hot, sel, list]);

  const it = list.find(x => x.id === sel);
  return (
    <aside className="mapwrap" aria-label={t("Mapa de anúncios")}>
      <div className="maphead"><button type="button" className="btn btn-ghost mapback" onClick={onBack}>{t("Lista")}</button><span id="mapTitle">{nAds(list.length)}</span>{showClear && <button className="linkbtn" onClick={onClearZona}>{t("Ver todas")}</button>}</div>
      <div className="mapstage">
        <div ref={el} style={{ position: "absolute", inset: 0 }} />
        {drawing && <div className="drawpad" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />}
        <div className="drawbar">
          {drawing ? <><span className="drawhint">{t("Desenha a zona com o dedo ou o rato")}</span><button type="button" className="btn btn-ghost" onClick={endDraw}>{t("Cancelar")}</button></>
            : area ? <><button type="button" className="btn btn-sea" onClick={startDraw}>{PENCIL}{t("Desenhar outra")}</button><button type="button" className="btn btn-ghost" onClick={() => onArea(null)}>{t("Apagar zona")}</button></>
            : <button type="button" className="btn btn-sea" onClick={startDraw}>{PENCIL}{t("Desenhar zona")}</button>}
        </div>
        {it && (
          <div className="mappeek">
            <Link className="open" href={`/anuncio/${it.id}`}>
              <span className="thumb" dangerouslySetInnerHTML={{ __html: art(it) }} />
              <span className="grow"><span className="price"><Price it={it} /></span><span className="title">{it.titulo}</span>{it.len ? <span className="dims">{medidas(it)}</span> : null}<span className="meta"><span className="loc">{PIN}{placeOf(it)}</span></span></span>
            </Link>
            <button type="button" className="icon-btn" data-peekx onClick={() => setSel(null)} aria-label={t("Fechar")}>×</button>
          </div>
        )}
      </div>
    </aside>
  );
}
