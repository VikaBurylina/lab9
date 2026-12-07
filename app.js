import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { fileURLToPath } from 'node:url';
import { hashPassword, verifyPassword, issueToken, auth } from './auth.js';
import { normalizeTitle, isStatus, MIN_TITLE, MAX_TITLE } from './validation.js';

const PUBLIC_DIR = fileURLToPath(new URL('./public', import.meta.url));

export function createApp(db, secret) {
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET required');
  const app = express();
  // upgrade-insecure-requests вимкнено, щоб сторінка працювала на http://localhost
  app.use(helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: { 'upgrade-insecure-requests': null }
    }
  }));
  app.use(express.json({ limit: '16kb' }));
  app.use(express.static(PUBLIC_DIR));
  app.use('/api/auth', rateLimit({
    windowMs: 60000, limit: 20,
    standardHeaders: true, legacyHeaders: false,
    message: { error: 'Забагато спроб, спробуйте за хвилину' }
  }));

  function credentials(body) {
    const { email, password } = body || {};
    if (typeof email !== 'string' || email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        typeof password !== 'string' || password.length < 12 ||
        password.length > 128) return null;
    return { email: email.trim().toLowerCase(), password };
  }

  app.post('/api/auth/register', (req, res) => {
    const c = credentials(req.body);
    if (!c) return res.status(400).json({ error: 'Некоректні дані' });
    const { salt, hash } = hashPassword(c.password);
    const r = db.prepare(`INSERT OR IGNORE INTO users(email,salt,hash)
      VALUES(?,?,?)`).run(c.email, salt, hash);
    if (!r.changes) return res.status(409).json({ error: 'Email зайнято' });
    res.status(201).json({ id: Number(r.lastInsertRowid) });
  });

  app.post('/api/auth/login', (req, res) => {
    const c = credentials(req.body);
    if (!c) return res.status(400).json({ error: 'Некоректні дані' });
    const user = db.prepare('SELECT * FROM users WHERE email=?').get(c.email);
    if (!user || !verifyPassword(c.password, user))
      return res.status(401).json({ error: 'Невірні облікові дані' });
    res.json({ token: issueToken(user.id, secret) });
  });

  app.use('/api/projects', auth(secret));

  const fields = 'id,title,status,created_at';
  const get = db.prepare(`SELECT ${fields} FROM projects
    WHERE id=? AND owner_id=?`);

  // Повертає очищені дані або повідомлення про помилку
  function check(title, status) {
    const clean = normalizeTitle(title);
    if (!clean)
      return { error: `Назва має містити від ${MIN_TITLE} до ${MAX_TITLE} символів` };
    if (!isStatus(status)) return { error: 'Некоректний стан проєкту' };
    return { title: clean, status };
  }

  app.get('/api/projects', (req, res) => {
    res.json(db.prepare(`SELECT ${fields} FROM projects
      WHERE owner_id=? ORDER BY id DESC`).all(req.userId));
  });

  app.get('/api/projects/:id', (req, res) => {
    const row = get.get(req.params.id, req.userId);
    if (!row) return res.sendStatus(404);
    res.json(row);
  });

  app.post('/api/projects', (req, res) => {
    const { title, status = 'planned' } = req.body || {};
    const v = check(title, status);
    if (v.error) return res.status(400).json({ error: v.error });
    const r = db.prepare(`INSERT INTO projects(owner_id,title,status)
      VALUES(?,?,?)`).run(req.userId, v.title, v.status);
    res.status(201).json(get.get(r.lastInsertRowid, req.userId));
  });

  app.patch('/api/projects/:id', (req, res) => {
    const old = get.get(req.params.id, req.userId);
    if (!old) return res.sendStatus(404);
    const { title = old.title, status = old.status } = req.body || {};
    const v = check(title, status);
    if (v.error) return res.status(400).json({ error: v.error });
    db.prepare(`UPDATE projects SET title=?,status=?
      WHERE id=? AND owner_id=?`).run(v.title, v.status, old.id, req.userId);
    res.json(get.get(old.id, req.userId));
  });

  app.delete('/api/projects/:id', (req, res) => {
    const r = db.prepare('DELETE FROM projects WHERE id=? AND owner_id=?')
      .run(req.params.id, req.userId);
    res.sendStatus(r.changes ? 204 : 404);
  });

  app.use('/api', (req, res) => res.status(404).json({ error: 'Не знайдено' }));
  app.use((err, req, res, next) => {
    if (err.status === 400 || err.status === 413)
      return res.status(err.status).json({ error: 'Некоректний запит' });
    console.error(err);
    res.status(500).json({ error: 'Помилка сервера' });
  });
  return app;
}
