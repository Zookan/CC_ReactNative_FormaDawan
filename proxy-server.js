const http = require('http');
const https = require('https');
const { URL } = require('url');
const nodemailer = require('nodemailer');

const TARGET = 'https://dawan.org';
const PORT = 3001;

const transporter = nodemailer.createTransport({
  host: '127.0.0.1',
  port: 1025,
  secure: false,
  tls: { rejectUnauthorized: false },
});

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  setCors(res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const pathname = new URL(req.url, `http://localhost:${PORT}`).pathname;

  if (req.method === 'POST' && pathname === '/devis') {
    try {
      const payload = JSON.parse((await readBody(req)) || '{}');
      const { name, email, message, trainingTitle, trainingSlug, customPrice } =
        payload;

      if (!name?.trim() || !email?.trim() || !trainingTitle?.trim()) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Champs requis manquants.' }));
        return;
      }

      await transporter.sendMail({
        from: '"Catalogue Dawan" <devis@dawan.local>',
        to: 'commercial@dawan.local',
        replyTo: email.trim(),
        subject: `Demande de devis — ${trainingTitle}`,
        text: [
          'Nouvelle demande de devis',
          '',
          `Formation : ${trainingTitle}`,
          `Slug : ${trainingSlug ?? ''}`,
          `Tarif : ${customPrice ?? 'N/A'} €`,
          '',
          `Nom : ${name.trim()}`,
          `Email : ${email.trim()}`,
          `Message : ${message?.trim() || '(aucun)'}`,
        ].join('\n'),
      });

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    } catch (error) {
      console.error('Erreur envoi devis:', error);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: "Impossible d'envoyer le devis." }));
    }
    return;
  }

  const targetUrl = new URL(req.url, TARGET);

  const proxyReq = https.request(
    {
      hostname: targetUrl.hostname,
      port: 443,
      path: targetUrl.pathname + targetUrl.search,
      method: req.method,
      headers: { host: targetUrl.hostname },
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode, proxyRes.headers);
      proxyRes.pipe(res);
    }
  );

  proxyReq.on('error', () => {
    res.writeHead(502);
    res.end('Proxy error');
  });

  req.pipe(proxyReq);
});

server.listen(PORT, () => {
  console.log(`CORS proxy: http://localhost:${PORT} → ${TARGET}`);
  console.log(`Devis SMTP → MailHog (localhost:1025) | UI: http://localhost:8025`);
});
