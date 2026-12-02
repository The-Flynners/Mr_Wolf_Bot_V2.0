/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * index.js - System Launcher & Connection Bootstrap (ESM Murni)
 */

import makeWASocket, { useMultiFileAuthState, fetchLatestBaileysVersion } from '@whiskeysockets/baileys';
import pino from 'pino';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// Import komponen internal dari langkah-langkah sebelumnya
import { pluginLoader } from './lib/plugins.js';
import { configureCoreEngine } from './wolf-core.js';
import { logger } from './lib/utils.js';
import { botSettings } from './config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const authDir = join(__dirname, './auth_info');

if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
}

/**
 * Fungsi utama peluncur koneksi WhatsApp Socket v2
 */
async function startWolfSystem() {
    // --- 1. BOOTSTRAP: MUAT PLUGIN DINAMIS ---
    await pluginLoader.init();

    // --- 2. MANAJEMEN OTENTIKASI (MULTIFILE AUTH STATE) ---
    const { state, saveCreds } = await useMultiFileAuthState(authDir);
    
    const { version, isLatest } = await fetchLatestBaileysVersion();
    logger.info(`Menggunakan Versi Web WA: ${version.join('.')}, Status Terbaru: ${isLatest}`);

    // STRATEGI NO-BUG: Deteksi otomatis interop default export Baileys 🚀
    const socketFactory = makeWASocket.default || makeWASocket;

    // --- 3. MERAKIT INSTANS SOKET BAILEYS (MAC OS EMULATION) ---
    const sock = socketFactory({
        version,
        auth: state,
        printQRInTerminal: true, 
        
        // KUNCI UTAMA: Ubah menjadi 'silent' agar terminal bersih dari sampah JSON! 🚀
        logger: pino({ level: 'silent' }), 
        
        browser: [botSettings.browserName, botSettings.browserType, '1.0.0'],
        syncFullHistory: false, 
        markOnlineOnConnect: true
    });

    // --- 4. SUNTIKKAN SIKLUS HIDUP CORE ENGINE ---
    configureCoreEngine(sock, startWolfSystem);

    sock.ev.on('creds.update', saveCreds);
}

// Jalankan sistem utama secara otonom! ⌬
startWolfSystem().catch((error) => {
    logger.error('Kernel Crash saat inisialisasi awal launcher system!', error);
});