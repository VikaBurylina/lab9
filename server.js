import 'dotenv/config';
import { openDb } from './db.js';
import { createApp } from './app.js';

const db = openDb(process.env.DB_PATH);
const app = createApp(db, process.env.JWT_SECRET);
app.listen(Number(process.env.PORT || 3000), '0.0.0.0',
  () => console.log('Server ready: http://localhost:' + (process.env.PORT || 3000)));
