import nodemailer from "nodemailer";
import { timingSafeEqual } from "node:crypto";

// Envia um e-mail a quem recebeu uma mensagem no chat.
// Quem chama é a própria base de dados (Supabase), com a senha NOTIFY_SECRET.
export const runtime = "nodejs";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clip = (s, n) => { s = String(s ?? ""); return s.length > n ? s.slice(0, n) + "…" : s; };

function sameSecret(a, b){
  const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || ""));
  return x.length > 0 && x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(req){
  const secret = process.env.NOTIFY_SECRET;
  if (!secret || !sameSecret(req.headers.get("x-surfloop-secret"), secret)) return Response.json({ ok: false }, { status: 401 });
  const { SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_USER || !SMTP_PASS) return Response.json({ ok: false, error: "smtp-not-configured" }, { status: 500 });

  let d;
  try { d = await req.json(); } catch { return Response.json({ ok: false }, { status: 400 }); }
  const to = String(d.to || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) || !d.conversation_id) return Response.json({ ok: false }, { status: 400 });

  const who = clip(d.sender_name || "Alguém", 60);
  const item = clip(d.listing_title || "", 120);
  const body = clip(d.body || "", 1500);
  const selling = !!d.recipient_is_seller;
  const url = `${SITE}/chat/${encodeURIComponent(d.conversation_id)}`;

  const subject = item ? `${who} enviou-te uma mensagem: ${item}` : `${who} enviou-te uma mensagem no Surfloop`;
  const intro = selling ? `${who} tem uma pergunta sobre o teu anúncio` : `${who} respondeu à tua mensagem sobre`;
  const text = `${intro}${item ? ` "${item}"` : ""}:\n\n${body}\n\nResponde aqui: ${url}\n\n—\nSurfloop · material de surf em segunda mão\nRecebes este e-mail porque tens conta no Surfloop. Só avisamos da primeira mensagem até a leres.\n\n(EN) ${who} sent you a message on Surfloop. Reply here: ${url}`;
  const html = `<!doctype html><html><body style="margin:0;background:#f3f6f7;font-family:Arial,Helvetica,sans-serif;color:#13262D">
<div style="max-width:520px;margin:0 auto;padding:24px 16px">
  <div style="font-size:22px;font-weight:800;color:#04111B;margin-bottom:16px">Surfloop</div>
  <div style="background:#fff;border-radius:14px;padding:20px;border:1px solid #dde6e9">
    <p style="margin:0 0 12px;font-size:15px">${esc(intro)}${item ? ` <strong>${esc(item)}</strong>` : ""}:</p>
    <div style="background:#eef7f7;border-left:4px solid #22D3D0;border-radius:8px;padding:12px 14px;font-size:15px;white-space:pre-wrap">${esc(body)}</div>
    <p style="margin:20px 0 4px"><a href="${esc(url)}" style="display:inline-block;background:#22D3D0;color:#04111B;font-weight:700;text-decoration:none;padding:12px 20px;border-radius:999px">Responder no Surfloop</a></p>
  </div>
  <p style="font-size:12px;color:#6b8290;margin:16px 4px 0">Recebes este e-mail porque tens conta no Surfloop. Só avisamos da primeira mensagem de cada conversa até a leres.<br>(EN) ${esc(who)} sent you a message on Surfloop. <a href="${esc(url)}" style="color:#0f8f8d">Reply here</a>.</p>
</div></body></html>`;

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS }
  });
  try {
    await transport.sendMail({ from: process.env.MAIL_FROM || `Surfloop <${SMTP_USER}>`, to, subject, text, html });
    return Response.json({ ok: true });
  } catch (e) {
    console.error("aviso-mensagem: falhou o envio", e?.message);
    return Response.json({ ok: false, error: "send-failed" }, { status: 502 });
  }
}
