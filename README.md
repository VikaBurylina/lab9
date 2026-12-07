# Студентські проєкти (ЛР №9, варіант 3)

Фінальний проєкт з дисципліни «Сучасні технології створення WEB додатків»:
вебзастосунок з клієнтською частиною, сервером (Express, REST API) і реляційною
базою даних SQLite. Виконала: Буриліна В. С., група КН-2401, ЧДТУ.

## Можливості

- реєстрація, вхід і вихід; паролі зберігаються як scrypt-хеш із сіллю, сесія - JWT;
- особистий кабінет: створення, перегляд, редагування і видалення власних проєктів;
- статус виконання проєкту (заплановано / у роботі / готово), пошук за назвою, фільтр за статусом, лічильники;
- правило валідації варіанта 3: назва проєкту від 5 до 80 символів після trim;
- серверний контроль доступу: усі запити фільтруються за `owner_id`, чужий запис дає 404;
- адаптивний інтерфейс, підписи полів, видимий фокус, повідомлення `role="status"`;
- дані зберігаються у файлі SQLite і не втрачаються після перезапуску сервера.

## Запуск

Потрібні Node.js 22 LTS (або новіша LTS) і npm.

```bash
npm install
cp .env.example .env        # у Windows: copy .env.example .env
```

Згенеруйте секрет і вставте його в `.env` замість `REPLACE_WITH_RANDOM_SECRET`
(не менше 32 символів):

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

```bash
npm run seed    # демо-користувач і 12 проєктів (не обов'язково)
npm start       # http://localhost:3000
```

Демо-вхід після `npm run seed`: `demo@example.test` / `Demo-password-123`.

## Тести

```bash
npm test
```

28 автоматизованих тестів (`node --test`): 12 модульних для `validation.js` і
16 інтеграційних для API (Supertest, БД у пам'яті), у тому числі перевірка
меж 4/5/80/81, захисту чужих записів і збереження даних після перезапуску.
CI (GitHub Actions) запускає `npm ci` та `npm test` для кожного push.

## REST API

| Метод | Маршрут | Результат |
| --- | --- | --- |
| POST | /api/auth/register | 201 / 400 / 409 |
| POST | /api/auth/login | 200 / 400 / 401 |
| GET | /api/projects | 200 / 401 |
| GET | /api/projects/:id | 200 / 404 |
| POST | /api/projects | 201 / 400 |
| PATCH | /api/projects/:id | 200 / 400 / 404 |
| DELETE | /api/projects/:id | 204 / 404 |

Усі маршрути `/api/projects` потребують заголовка `Authorization: Bearer <token>`.

## Структура

```
public/index.html, style.css, app.js   клієнт (JavaScript без фреймворку)
db.js          схема БД і підключення
validation.js  правило варіанта 3 (назва 5-80 символів), статуси
auth.js        хешування паролів, JWT, middleware
app.js         Express: REST API, захист, статика
server.js      запуск сервера
seed.js        демонстраційні дані
test/          модульні та інтеграційні тести
.github/workflows/ci.yml   CI
Dockerfile     контейнер (додатково)
```

## Docker (додатково)

```bash
docker build -t student-projects .
docker run --rm -p 127.0.0.1:3000:3000 --env-file .env -e DB_PATH=/data/projects.db -v projects-data:/data student-projects
```

## Обмеження

Навчальний прототип: токен зберігається лише в пам'яті сторінки (після F5 потрібно
увійти знову), вихід не відкликає токен на сервері. Для production потрібні HTTPS,
відкликання токенів, аудит і резервне копіювання.
