/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * lib/plugins.js - Dynamic Plugin Loader (ESM Murni)
 */

import fs from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { logger } from './utils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const pluginsDir = join(__dirname, '../plugins');

// Inisialisasi Map Global untuk menampung seluruh komando aktif
global.plugins = new Map();

export const pluginLoader = {
    /**
     * Memindai direktori utama dan sub-folder kategori secara rekursif
     */
    async init() {
        global.plugins.clear();
        logger.info('Memulai pemindaian modul plugin modular v2...');
        
        try {
            if (!fs.existsSync(pluginsDir)) {
                fs.mkdirSync(pluginsDir, { recursive: true });
            }

            const categories = fs.readdirSync(pluginsDir);

            for (const category of categories) {
                const categoryPath = join(pluginsDir, category);
                const stat = fs.statSync(categoryPath);

                if (stat.isDirectory()) {
                    // Jika elemen adalah folder kategori (e.g., ADMIN, DOWNLOAD)
                    const files = fs.readdirSync(categoryPath).filter(file => file.endsWith('.js'));
                    for (const file of files) {
                        await this.load(join(categoryPath, file), `${category}/${file}`);
                    }
                } else if (category.endsWith('.js')) {
                    // Jika berkas plugin berada langsung di root folder plugins/ (e.g., menu.js)
                    await this.load(categoryPath, category);
                }
            }
            
            logger.success(`Berhasil mengaktifkan ${global.plugins.size} perintah modular ke dalam RAM.`);
        } catch (error) {
            logger.error('Gagal melakukan inisialisasi plugin loader!', error);
        }
    },

    /**
     * Memuat atau memperbarui modul plugin ke dalam memori runtime via ESM Dynamic Import
     * @param {string} fullPath Path absolut berkas
     * @param {string} relativePath Path relatif untuk kebutuhan logging
     */
    async load(fullPath, relativePath) {
        try {
            // Konversi path absolut menjadi URL format file:// yang valid untuk ESM Import natif
            const fileUrl = pathToFileURL(fullPath).href;
            
            // Lakukan cache-busting dengan menambahkan query timestamp agar modul bisa di-reload tanpa restart bot! 😹
            const module = await import(`${fileUrl}?update=${Date.now()}`);
            
            if (!module.handle || !module.config) {
                logger.warn(`Plugin terabaikan [${relativePath}]: Ekspor 'handle' atau 'config' tidak ditemukan.`);
                return;
            }

            const config = module.config;
            const commandKeys = Array.isArray(config.command) ? config.command : [config.command];

            // Petakan setiap alias kata kunci perintah ke dalam Map Global
            for (const cmd of commandKeys) {
                global.plugins.set(cmd.toLowerCase(), {
                    handle: module.handle,
                    config: config,
                    filePath: fullPath
                });
            }
        } catch (error) {
            logger.error(`Gagal memuat berkas plugin: ${relativePath}`, error);
        }
    }
};

Object.freeze(pluginLoader);