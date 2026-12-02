/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * lib/database.js - SQLite WAL Mode Data Access Layer (ESM Murni)
 */

import Database from 'better-sqlite3';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { economySettings } from '../config.js';

// Resolusi path lokal demi keandalan ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dbDir = join(__dirname, '../database');
const dbPath = join(dbDir, 'bot.db');

// Pastikan direktori database sudah terbuat sebelum inisialisasi SQLite
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// Inisialisasi Database Engine dengan konfigurasi performa maksimal
export const db = new Database(dbPath, { 
    verbose: process.env.NODE_ENV === 'development' ? console.log : null 
});

// Aktifkan WAL Mode & Pengaturan Sinkronisasi Disk untuk optimasi RAM 4GB 🚀
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');
db.pragma('temp_store = MEMORY');
db.pragma('cache_size = -4000'); // Batasi alokasi cache sekitar 4MB saja

/**
 * ====================================================================
 * INISIALISASI SKEMA TABEL NATIVE
 * ====================================================================
 */

// 1. Tabel Users - Menyimpan profil ekonomi, level, dan reputasi user
db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
        jid TEXT PRIMARY KEY,
        name TEXT,
        money INTEGER DEFAULT ${economySettings.startingMoney},
        limit_count INTEGER DEFAULT ${economySettings.startingLimit},
        level INTEGER DEFAULT 1,
        xp INTEGER DEFAULT 0,
        warning_count INTEGER DEFAULT 0,
        banned INTEGER DEFAULT 0,
        last_claim INTEGER DEFAULT 0,
        pets TEXT DEFAULT '',
        personal TEXT DEFAULT 'User'
    )
`).run();

// 2. Tabel Groups - Menyimpan status konfigurasi moderasi keamanan grup
db.prepare(`
    CREATE TABLE IF NOT EXISTS groups (
        jid TEXT PRIMARY KEY,
        antilink INTEGER DEFAULT 0,
        antibadword INTEGER DEFAULT 0,
        antispam INTEGER DEFAULT 0,
        welcome INTEGER DEFAULT 0,
        mute INTEGER DEFAULT 0,
        sewa_expired INTEGER DEFAULT 0
    )
`).run();

// 3. Tabel Badwords
db.prepare(`
    CREATE TABLE IF NOT EXISTS badwords (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        group_jid TEXT,
        word TEXT,
        UNIQUE(group_jid, word)
    )
`).run();

/**
 * ⌬ Migrasi Skema Otomatis (Anti-Crash) ⌬
 */
(function syncSchema() {
    const tables = ['users'];
    const columns = {
        users: ['pets', 'personal']
    };

    tables.forEach(table => {
        const existingCols = db.prepare(`PRAGMA table_info(${table})`).all().map(c => c.name);
        columns[table].forEach(col => {
            if (!existingCols.includes(col)) {
                const type = 'TEXT';
                const def = col === 'pets' ? "''" : "'User'";
                db.prepare(`ALTER TABLE ${table} ADD COLUMN ${col} ${type} DEFAULT ${def}`).run();
                console.log(`[DATABASE] Migrasi sukses: Kolom '${col}' ditambahkan ke tabel '${table}'.`);
            }
        });
    });
})();

// Indeks tambahan untuk mempercepat pencarian data (Query Optimization)
db.prepare(`CREATE INDEX IF NOT EXISTS idx_badwords_group ON badwords(group_jid)`).run();


/**
 * ====================================================================
 * CORE DATABASE METHOD WRAPPERS (STRICT NO-MUTATION)
 * ====================================================================
 */
export const dbQuery = {
    /**
     * Mengambil satu baris data secara instan
     */
    get(sql, params = []) {
        return db.prepare(sql).get(params);
    },

    /**
     * Mengambil banyak baris data dalam bentuk Array murni
     */
    all(sql, params = []) {
        return db.prepare(sql).all(params);
    },

    /**
     * Mengeksekusi perintah INSERT, UPDATE, DELETE dengan aman
     */
    run(sql, params = []) {
        return db.prepare(sql).run(params);
    },

    /**
     * Transaksi massal aman untuk mencegah kerusakan database (*race conditions*)
     */
    transaction(fn) {
        return db.transaction(fn);
    }
};

// Amankan objek agar tidak dirusak oleh runtime eksternal 😹
Object.freeze(dbQuery);