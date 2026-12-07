// Наповнює БД демонстраційними даними: 1 користувач і 12 проєктів.
// Запуск: npm run seed
import 'dotenv/config';
import { openDb } from './db.js';
import { hashPassword } from './auth.js';

const EMAIL = 'demo@example.test';
const PASSWORD = 'Demo-password-123';
const DEMO = [
  ['Сайт кафедри', 'done'],
  ['Телеграм-бот для розкладу', 'active'],
  ['Система обліку лабораторних', 'active'],
  ['Мобільний застосунок для студентів', 'planned'],
  ['IoT-моніторинг аудиторії', 'active'],
  ['Каталог навчальних курсів', 'done'],
  ['Чат-бот підтримки абітурієнтів', 'planned'],
  ['Портал студентських новин', 'done'],
  ['Аналіз успішності групи', 'planned'],
  ['Гра-вікторина з веб-технологій', 'active'],
  ['Електронна бібліотека кафедри', 'planned'],
  ['Сервіс бронювання аудиторій', 'done']
];

const db = openDb(process.env.DB_PATH);
let user = db.prepare('SELECT id FROM users WHERE email=?').get(EMAIL);
if (!user) {
  const { salt, hash } = hashPassword(PASSWORD);
  const r = db.prepare('INSERT INTO users(email,salt,hash) VALUES(?,?,?)')
    .run(EMAIL, salt, hash);
  user = { id: Number(r.lastInsertRowid) };
}
const { n } = db.prepare('SELECT COUNT(*) AS n FROM projects WHERE owner_id=?')
  .get(user.id);
if (n > 0) {
  console.log(`Демо-дані вже є (${n} проєктів). Нічого не додано.`);
} else {
  const ins = db.prepare('INSERT INTO projects(owner_id,title,status) VALUES(?,?,?)');
  for (const [title, status] of DEMO) ins.run(user.id, title, status);
  console.log(`Додано ${DEMO.length} проєктів. Вхід: ${EMAIL} / ${PASSWORD}`);
}
db.close();
