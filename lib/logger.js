/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * lib/logger.js - Professional Winston Logging Subsystem (ESM Murni)
 */

import winston from 'winston';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Kustomisasi Format Tampilan Terminal dan Timestamp 🖥️✨
const customFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.colorize(),
    winston.format.printf(({ timestamp, level, message }) => {
        return `[${timestamp}] ${level}: ${message}`;
    })
);

// Inisialisasi Instans Utama Winston Logger
export const logger = winston.createLogger({
    level: 'info',
    format: customFormat,
    transports: [
        // 1. Aliran Output Utama ke Terminal Arch Linux
        new winston.transports.Console(),
        
        // 2. Penyimpanan Otomatis Khusus Log Eror Komponen Core Engine
        new winston.transports.File({ 
            filename: path.join(__dirname, '..', 'database', 'error.log'), 
            level: 'error' 
        }),
        
        // 3. Penyimpanan Gabungan Seluruh Aktivitas Jaringan Bot
        new winston.transports.File({ 
            filename: path.join(__dirname, '..', 'database', 'combined.log') 
        })
    ]
});

/**
 * Mengirimkan log kustom terformat khas tracking Mr. Wolf
 * @param {string} type Label pelacak (Contoh: EXEC, TRACKING, DEBUG)
 * @param {string} message Pesan log utama
 */
export const logCustom = (type, message) => {
    // Memberikan warna pembeda otomatis untuk mempermudah pemindaian mata
    let coloredType = type.toUpperCase();
    logger.info(`[${coloredType}] ${message}`);
};

// Ekspor Alias Fungsi Bersih untuk Kemudahan Implementasi Internal
export const info = (msg) => logger.info(msg);
export const error = (msg) => logger.error(msg);
export const warn = (msg) => logger.warn(msg);
export const debug = (msg) => logger.debug(msg);

export default { logger, logCustom, info, error, warn, debug };