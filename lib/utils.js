/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * lib/utils.js - Native Ultra-Lightweight Utilities (ESM Murni)
 */

import chalk from 'chalk';
import { loadingConfig } from './emojiLoading.js'; // Mengambil konfigurasi emoji

/**
 * Fungsi animasi loading dinamis via Emoji Reaksi WA (Global)
 * @param {Object} sock - Instance socket Baileys
 * @param {Object} m - Objek pesan terserialisasi m murni
 */
export async function startLoading(sock, m) {
    const icons = loadingConfig.clockIcons;
    const targetKey = m.msg?.key || m.key; // Mengunci target pesan user yang memicu perintah
    
    // Kirim reaksi awal
    await sock.sendMessage(m.remoteJid, { react: { text: icons[0], key: targetKey } }).catch(() => {});
    
    let i = 0;
    const interval = setInterval(async () => {
        i = (i + 1) % icons.length;
        try {
            // Perbarui emoji reaksi secara berkala
            await sock.sendMessage(m.remoteJid, { 
                react: { text: icons[i], key: targetKey } 
            });
        } catch (e) {
            clearInterval(interval);
        }
    }, loadingConfig.interval);

    return {
        stop: async (finalEmoji = "✅") => {
            clearInterval(interval);
            // Berikan reaksi akhir (centang/sukses) atau hapus reaksi jika finalEmoji dikosongkan
            await sock.sendMessage(m.remoteJid, { react: { text: finalEmoji, key: targetKey } }).catch(() => {});
        }
    };
}

/**
 * Normalisasi nomor telepon menjadi JID WhatsApp yang valid
 */
export function parseJid(text) {
    if (!text) return '';
    const cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned.endsWith('g.us') || cleaned.endsWith('s.whatsapp.net')) return cleaned;
    return cleaned.includes('-') ? `${cleaned}@g.us` : `${cleaned}@s.whatsapp.net`;
}

/**
 * Format timestamp milidetik menjadi String Waktu Lokalisasi Indonesia (WIB)
 */
export function formatDateTime(timestamp = Date.now()) {
    const date = new Date(timestamp);
    return date.toLocaleString('id-ID', {
        timeZone: 'Asia/Jakarta',
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    }) + ' WIB';
}

/**
 * Konversi durasi milidetik menjadi string waktu yang mudah dibaca
 */
export function formatDuration(ms) {
    if (isNaN(ms) || ms < 0) return '0 detik';
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));

    const parts = [];
    if (days > 0) parts.push(`${days} hari`);
    if (hours > 0) parts.push(`${hours} jam`);
    if (minutes > 0) parts.push(`${minutes} menit`);
    if (seconds > 0) parts.push(`${seconds} detik`);

    return parts.join(', ') || '0 detik';
}

/**
 * Format ukuran byte menjadi satuan yang manusiawi
 */
export function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Fungsi Penunda Waktu Non-Blocking Berbasis Promise
 */
export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Sistem Logger Konsol Berwarna Khas Core Engine ⌬
 */
export const logger = {
    info(msg) {
        console.log(`${chalk.cyan('[⌬ INFO]')} ${chalk.white(msg)}`);
    },
    success(msg) {
        console.log(`${chalk.green('[⌬ SUCCESS]')} ${chalk.greenBright(msg)}`);
    },
    warn(msg) {
        console.log(`${chalk.yellow('[⌬ WARNING]')} ${chalk.yellowBright(msg)}`);
    },
    error(msg, err) {
        console.error(`${chalk.red('[⌬ KERNEL ERROR]')} ${chalk.redBright(msg)}`);
        if (err) console.error(chalk.red(err.stack || err));
    }
};

Object.freeze(logger);

/**
 * Helper untuk memvalidasi dan memotong limit sebelum menjalankan fitur utama
 * @param {Object} sock - Instance socket Baileys
 * @param {Object} m - Objek pesan m murni
 * @param {number} cost - Jumlah limit yang dipotong untuk fitur ini
 * @param {Function} callback - Fungsi utama yang akan dijalankan jika limit aman
 */
export async function withLimit(sock, m, cost, callback) {
    const { users, listOwner } = await import('./users.js'); // Lazy import untuk mencegah circular dependency
    
    // 1. Cek apakah pengirim adalah Owner. Jika iya, buat biayanya GRATIS (0)
    const ownerList = listOwner();
    const senderNumber = m.sender.split('@')[0];
    const isOwner = ownerList.some(o => o.toString() === senderNumber);
    
    const finalCost = isOwner ? 0 : cost;

    // 2. Jika ada biaya limit yang harus dibayar, lakukan pemotongan
    if (finalCost > 0) {
        const isAllowed = await users.consumeLimit(m.sender, finalCost);
        if (!isAllowed) {
            return m.reply(`❌ *Limit tidak cukup!* Kamu butuh *${finalCost}* limit untuk menggunakan fitur ini.\nKetik *.claim* untuk mengisi kembali limit kamu.`);
        }
    }
    
    // 3. Eksekusi fungsi utama plugin
    return await callback();
}