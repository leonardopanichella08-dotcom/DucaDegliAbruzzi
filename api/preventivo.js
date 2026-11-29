/**
 * Funzione Vercel: riceve le richieste di preventivo e le iscrizioni alla newsletter
 * e le spedisce per email con Resend (https://resend.com).
 *
 * Variabili d'ambiente (Vercel → Project → Settings → Environment Variables):
 *   RESEND_API_KEY     chiave del proprio account Resend (obbligatoria)
 *   PREVENTIVO_EMAIL   indirizzo che riceve le richieste (obbligatorio)
 *   RESEND_FROM        mittente, opzionale. Senza dominio verificato su Resend si usa
 *                      "onboarding@resend.dev", che può scrivere solo all'email dell'account Resend.
 *
 * Nessun dato viene salvato: la richiesta diventa una email e basta.
 */

const MAX = { short: 120, note: 2000 };

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const clip = (s, n) => String(s ?? "").trim().slice(0, n);
const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const itDate = (s) => (isDate(s) ? s.split("-").reverse().join("/") : s);

function quoteEmail(d) {
  const ages = Object.keys(d)
    .filter((k) => /^eta_bambino_\d+$/.test(k))
    .sort()
    .map((k) => clip(d[k], 3))
    .filter(Boolean);
  const notti = isDate(d.arrivo) && isDate(d.partenza)
    ? Math.round((new Date(d.partenza) - new Date(d.arrivo)) / 864e5)
    : "";
  const rows = [
    ["Arrivo", itDate(d.arrivo)],
    ["Partenza", itDate(d.partenza) + (notti ? ` (${notti} notti)` : "")],
    ["Trattamento", d.trattamento],
    ["Adulti", d.adulti],
    ["Bambini", d.bambini + (ages.length ? ` — età: ${ages.join(", ")}` : "")],
    ["Nome", `${d.nome} ${d.cognome}`],
    ["E-mail", d.email],
    ["Telefono / WhatsApp", d.telefono],
    ["Come ci ha conosciuto", d.fonte || "—"],
    ["Newsletter", d.newsletter ? "Sì, vuole ricevere offerte" : "No"],
    ["Note", d.note || "—"],
    ["Lingua del sito", d.lingua === "en" ? "Inglese" : "Italiano"],
    ["Pagina", d.pagina || "—"],
  ];
  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;color:#2C1E1A;max-width:620px">
    <h2 style="font-family:Georgia,serif;font-weight:500;color:#5E1D28;margin:0 0 4px">Nuova richiesta di preventivo</h2>
    <p style="margin:0 0 18px;color:#635651">Dal sito Hotel Duca degli Abruzzi. Rispondi a questa email per scrivere direttamente all'ospite.</p>
    <table style="border-collapse:collapse;width:100%;font-size:14px">
      ${rows.map(([k, v]) => `<tr><td style="padding:9px 12px;border-bottom:1px solid #DED7CE;color:#635651;width:38%;vertical-align:top">${esc(k)}</td><td style="padding:9px 12px;border-bottom:1px solid #DED7CE;white-space:pre-wrap">${esc(v)}</td></tr>`).join("")}
    </table>
  </div>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");
  const subject = `Preventivo: ${d.nome} ${d.cognome} · ${itDate(d.arrivo)} → ${itDate(d.partenza)}`;
  return { subject, html, text };
}

function newsletterEmail(d) {
  const subject = `Nuova iscrizione newsletter: ${d.email}`;
  const text = `Nuova iscrizione alla newsletter dal sito.\nE-mail: ${d.email}\nLingua: ${d.lingua === "en" ? "Inglese" : "Italiano"}\nPagina: ${d.pagina || "—"}`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#2C1E1A"><h2 style="font-family:Georgia,serif;font-weight:500;color:#5E1D28">Nuova iscrizione alla newsletter</h2><p>E-mail: <strong>${esc(d.email)}</strong><br>Lingua: ${d.lingua === "en" ? "Inglese" : "Italiano"}<br>Pagina: ${esc(d.pagina || "—")}</p></div>`;
  return { subject, html, text };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "method_not_allowed" });
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.PREVENTIVO_EMAIL;
  if (!key || !to) return res.status(503).json({ ok: false, error: "not_configured" });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  if (!body || typeof body !== "object") return res.status(400).json({ ok: false, error: "bad_request" });

  // campo trappola per i bot: le persone non lo vedono e non lo compilano
  if (clip(body.sito_web, 10)) return res.status(200).json({ ok: true });

  const tipo = body.tipo === "newsletter" ? "newsletter" : "preventivo";
  const d = { lingua: body.lingua === "en" ? "en" : "it", pagina: clip(body.pagina, MAX.short) };
  d.email = clip(body.email, MAX.short);
  if (!isEmail(d.email)) return res.status(400).json({ ok: false, error: "invalid_email" });

  let mail;
  if (tipo === "newsletter") {
    mail = newsletterEmail(d);
  } else {
    for (const k of ["arrivo", "partenza", "trattamento", "adulti", "bambini", "nome", "cognome", "telefono", "fonte"]) d[k] = clip(body[k], MAX.short);
    d.note = clip(body.note, MAX.note);
    d.newsletter = body.newsletter === "on" || body.newsletter === true;
    for (const k of Object.keys(body)) if (/^eta_bambino_\d$/.test(k)) d[k] = clip(body[k], 3);
    if (!isDate(d.arrivo) || !isDate(d.partenza) || d.partenza <= d.arrivo || !d.trattamento || !d.nome || !d.cognome || !d.telefono) {
      return res.status(400).json({ ok: false, error: "missing_fields" });
    }
    mail = quoteEmail(d);
  }

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || "Sito Duca degli Abruzzi <onboarding@resend.dev>",
        to: [to],
        reply_to: d.email,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      }),
    });
    if (!r.ok) {
      console.error("Resend", r.status, await r.text());
      return res.status(502).json({ ok: false, error: "send_failed" });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("Resend fetch", e);
    return res.status(502).json({ ok: false, error: "send_failed" });
  }
};
