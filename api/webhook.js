// api/webhook.js
import fetch from 'node-fetch';

export default async function handler(req, res) {
  // 1. Security Check: Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).send({ message: 'Only POST requests allowed' });
  }

  // 2. Parse the body from TradingView
  // Note: TradingView sends text/plain sometimes, so we parse carefully
  let body = req.body;
  if (typeof body === 'string') {
    try {
        body = JSON.parse(body);
    } catch (e) {
        return res.status(400).send({ error: 'Invalid JSON' });
    }
  }

  const { type, price, ticker } = body;
  
  // Telegram Credentials (Store these in Vercel Environment Variables)
  const TG_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

  if (!TG_TOKEN || !CHAT_ID) {
      return res.status(500).json({ error: 'Missing Telegram Config' });
  }

  // 3. Construct the Message
  const emoji = type === 'BUY' ? '🟢 🚀' : '🔴 📉';
  const text = `
*🔥 New Sniper Signal!*
-----------------------
*Pair:* ${ticker}
*Signal:* ${type} ${emoji}
*Entry Price:* ${price}
*Strategy:* ICT Immediate Rebalance + High Vol
-----------------------
_Sent via Vercel Serverless_
  `;

  // 4. Send to Telegram
  try {
    const url = `https://api.telegram.org/bot${TG_TOKEN}/sendMessage`;
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: text,
        parse_mode: 'Markdown'
      })
    });

    return res.status(200).json({ status: 'Message Sent' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'Error sending message' });
  }
}
