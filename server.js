// MineMods Hub - Server
const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || '';
const DATA_FILE = path.join(__dirname, 'data', 'mods.json');

// CORS: GitHub Pages par host ki gayi site bhi is server ko call kar sake
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Headers', 'Content-Type, x-admin-key');
  res.set('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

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
    console.error(
