// MineMods Hub - Server
const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || '';
const DATA_FILE = path.join(__dirname, 'data', 'mods.json');

app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Default mods (pehli baar chalane par ye use honge)
const defaultMods = [
  {
    id: 1,
    name: 'Teleport Map Mod',
    author: 'Nikhil',
    version: '1.0',
    downloads: 1250,
    image: '',
    desc: 'Ek jagah se dusri jagah instant teleport karo!',
    link: 'https://www.curseforge.com/minecraft/mc-mods/teleport-map'
  },
  {
    id: 2,
    name: 'Dragon Elytra OP',
    author: 'Nikhil',
    version: '1.0',
    downloads: 850,
    image: '',
    desc: 'Ender Dragon wali sabse powerful Elytra!',
    link: 'https://www.curseforge.com/minecraft/mc-mods/dragon-elytra-op'
  }
];

function loadMods() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return defaultMods.map((m) => ({ ...m }));
  }
}

function saveMods() {
  try {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(mods, null, 2));
    return true;
  } catch (err) {
    console.error('Save nahi ho paya:', err.message);
    return false;
  }
}

// Admin check: request ke header mein x-admin-key hona chahiye
function requireAdmin(req, res, next) {
  if (!ADMIN_KEY) return res.status(503).json({ error: 'ADMIN_KEY set nahi hai' });
  if (req.get('x-admin-key') !== ADMIN_KEY) return res.status(401).json({ error: 'Galat admin key' });
  next();
}

let mods = loadMods();

// Health check (Render isi se check karta hai)
app.get('/health', (req, res) => res.json({ ok: true }));

// Sab mods
app.get('/api/mods', (req, res) => {
  res.json(mods);
});

// Download count badhao aur link do
app.post('/api/mods/:id/download', (req, res) => {
  const mod = mods.find((m) => m.id === Number(req.params.id));
  if (!mod) return res.status(404).json({ error: 'Mod nahi mila' });
  mod.downloads += 1;
  saveMods();
  res.json({ link: mod.link, downloads: mod.downloads });
});

// Naya mod add karo (admin only)
app.post('/api/mods', requireAdmin, (req, res) => {
  const { name, author, version, desc, link, image } = req.body || {};
  if (!name || !desc) return res.status(400).json({ error: 'name aur desc zaroori hain' });

  const mod = {
    id: mods.reduce((max, m) => Math.max(max, m.id), 0) + 1,
    name: String(name).slice(0, 100),
    author: String(author || 'Anonymous').slice(0, 60),
    version: String(version || '1.0').slice(0, 20),
    downloads: 0,
    image: String(image || '').slice(0, 300),
    desc: String(desc).slice(0, 500),
    link: String(link || '').slice(0, 300)
  };
  mods.push(mod);
  saveMods();
  res.status(201).json(mod);
});

// Mod delete karo (admin only)
app.delete('/api/mods/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const before = mods.length;
  mods = mods.filter((m) => m.id !== id);
  if (mods.length === before) return res.status(404).json({ error: 'Mod nahi mila' });
  saveMods();
  res.json({ deleted: id });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Route nahi mila' }));

app.listen(PORT, () => {
  console.log(`MineMods Hub chal gaya! Port ${PORT}`);
});
