// api/evaluate.js — funzione serverless Vercel.
// Riceve la richiesta dal frontend, allega la chiave API lato server
// (mai esposta al browser), chiama Anthropic, restituisce il risultato.
//
// Su Vercel questo file va messo esattamente in /api/evaluate.js nella
// root del progetto — Vercel lo pubblica automaticamente come endpoint
// POST /api/evaluate, senza configurazione aggiuntiva.
//
// Richiede una variabile d'ambiente ANTHROPIC_API_KEY impostata nel
// progetto Vercel (Settings > Environment Variables), presa dalla
// Console Anthropic (console.anthropic.com) — è un account separato
// dall'abbonamento Claude.ai, con fatturazione a consumo.

import { SYSTEM_PROMPT } from './_prompt.js';

const MAX_MESSAGE_LENGTH = 20000; // ~5000 parole, protezione minima contro input abnormi

// Limite di richieste per IP. È in memoria, quindi vale per singola istanza
// serverless e si azzera a ogni riavvio: frena l'abuso occasionale, non
// sostituisce il limite di spesa nella Console Anthropic.
const RATE_LIMIT = Number(process.env.RATE_LIMIT_PER_HOUR || 30);
const WINDOW_MS = 60 * 60 * 1000;
const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > RATE_LIMIT;
}

// Origini ammesse: il sito stesso e l'estensione Chrome. EXTENSION_IDS
// (separati da virgola) restringe l'accesso all'ID ufficiale dello Store;
// se non è impostata, è ammessa qualsiasi estensione. L'header Origin si
// può falsificare fuori dal browser: è un filtro, non un'autenticazione.
function originAllowed(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  let url;
  try { url = new URL(origin); } catch { return false; }
  if (url.protocol === 'chrome-extension:') {
    const ids = (process.env.EXTENSION_IDS || '').split(',').map(s => s.trim()).filter(Boolean);
    return ids.length === 0 || ids.includes(url.host);
  }
  const extra = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  return url.host === req.headers.host || extra.includes(origin);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Metodo non consentito' });
    return;
  }

  if (!originAllowed(req)) {
    res.status(403).json({ error: 'Origine non consentita' });
    return;
  }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) {
    res.status(429).json({ error: 'Troppe richieste, riprova più tardi' });
    return;
  }

  // Il campo "system" inviato dal client viene ignorato di proposito.
  const { message } = req.body || {};

  if (!message || typeof message !== 'string') {
    res.status(400).json({ error: 'Messaggio mancante' });
    return;
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    res.status(400).json({ error: 'Testo troppo lungo' });
    return;
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-5',
        max_tokens: 4096,
        // Thinking adattivo attivo: senza uno spazio di ragionamento il
        // modello tende ad appiattire i quattro criteri su un unico giudizio
        // complessivo invece di valutarli davvero uno per uno.
        thinking: { type: 'adaptive' },
        output_config: { effort: 'medium' },
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: message }]
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Anthropic API error', response.status, errText);
      res.status(502).json({ error: 'Errore dalla API Anthropic' });
      return;
    }

    const data = await response.json();
    res.status(200).json(data);
  } catch (err) {
    console.error('evaluate.js handler error', err);
    res.status(500).json({ error: 'Errore interno' });
  }
}
