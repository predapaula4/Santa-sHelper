const express = require('express');
const cors = require('cors');
const path = require('path');
const { createClient } = require('@libsql/client');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Conectare la baza de date (Turso in productie, fisier local in dev)
const db = createClient(
  process.env.TURSO_DATABASE_URL
    ? { url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN }
    : { url: 'file:wishlist.db' }
);

// Initializare tabel
async function initDb() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS wishlists (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      name      TEXT NOT NULL,
      item      TEXT NOT NULL,
      priority  TEXT DEFAULT 'normal',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('Tabelul wishlists este gata.');
}

// GET /api/wishlists - returneaza toate dorintele
app.get('/api/wishlists', async (req, res) => {
  try {
    const result = await db.execute('SELECT * FROM wishlists ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Eroare la citirea listei.' });
  }
});

// GET /api/wishlists/:name - returneaza dorintele unui anumit copil
app.get('/api/wishlists/:name', async (req, res) => {
  try {
    const result = await db.execute({
      sql: 'SELECT * FROM wishlists WHERE LOWER(name) = LOWER(?) ORDER BY created_at DESC',
      args: [req.params.name],
    });
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Eroare la citirea listei.' });
  }
});

// POST /api/wishlists - adauga o dorinta noua
app.post('/api/wishlists', async (req, res) => {
  const { name, item, priority } = req.body;

  if (!name || !item) {
    return res.status(400).json({ error: 'Numele si dorinta sunt obligatorii.' });
  }

  const safeName     = String(name).trim().slice(0, 100);
  const safeItem     = String(item).trim().slice(0, 500);
  const safePriority = ['mica', 'normal', 'mare'].includes(priority) ? priority : 'normal';

  try {
    const result = await db.execute({
      sql: 'INSERT INTO wishlists (name, item, priority) VALUES (?, ?, ?)',
      args: [safeName, safeItem, safePriority],
    });
    res.status(201).json({
      id:       Number(result.lastInsertRowid),
      name:     safeName,
      item:     safeItem,
      priority: safePriority,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Eroare la salvarea dorintei.' });
  }
});

// DELETE /api/wishlists/:id - sterge o dorinta
app.delete('/api/wishlists/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'ID invalid.' });
  }

  try {
    const result = await db.execute({
      sql: 'DELETE FROM wishlists WHERE id = ?',
      args: [id],
    });
    if (result.rowsAffected === 0) {
      return res.status(404).json({ error: 'Dorinta nu a fost gasita.' });
    }
    res.json({ message: 'Dorinta stearsa cu succes.' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Eroare la stergerea dorintei.' });
  }
});

// Pornire server
initDb()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🎅 Santa's Helper ruleaza la http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Nu s-a putut initializa baza de date:', err);
    process.exit(1);
  });
