/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * lib/strings.js - Centralized System Responses & Branding Text (ESM Murni)
 */

import { botSettings } from './config.js';

// Pengaturan branding dan emoji global (Edit ini untuk mengubah gaya bot secara total)
export const branding = {
    emoji: {
        denied: "😹",
        error: "💥",
        loading: "🔄",
        success: "✅",
        warning: "⚠️",
        security: "🚨",
        game: "🎮"
    },
    watermark: `\n\n*Powered by Kernel Zen Arch Linux*\n*${botSettings.botName} • 2026* ⌬`,
    divider: '═'.repeat(45)
};

export const systemResponses = {
    // Respons Akses & Hak Istimewa
    ownerOnly: `🛑 *AKSES DITOLAK!* Perintah ini adalah hak mutlak *Arsitek Utama* (Owner)! ${branding.emoji.denied}`,
    groupOnly: `👥 *KATA KUNCI TERBATAS!* Fitur ini hanya dapat dieksekusi di dalam lingkup Grup!`,
    adminOnly: `🛡️ *DINDING MODERASI!* Anda bukan Administrator grup ini. Perintah diabaikan! ${branding.emoji.denied}`,
    botAdmin: `🤖 *GAGAL EKSEKUSI!* Pastikan ${botSettings.botName} telah diangkat menjadi Admin grup! ${branding.emoji.error}`,
    
    // Sistem Keamanan
    badwordDetected: `⚠️ *DETEKSI SISTEM!* Kata kasar terdeteksi. Peringatan Anda bertambah!`,
    antilinkTriggered: `🚨 *KEAMANAN KETAT!* Tautan terlarang dideteksi. Memulai prosedur eliminasi... 🚀`,
    antiSpamWarning: `⚡ *ANTI-SPAM ACTIVE!* Tolong beri jeda 2 detik antar perintah, Kawan! ${branding.emoji.denied}`,
    
    // Status Respons Game & Sesi
    gameActive: `${branding.emoji.game} *SESI SEDANG BERJALAN!* Selesaikan permainan aktif di grup ini terlebih dahulu!`,
    noSession: `❌ *TIDAK ADA SESI!* Tidak ada permainan aktif yang terdaftar di koordinat grup ini.`,
    wrongAnswer: `${branding.emoji.error} *SALAH!* Jawaban Anda kurang tepat. Coba lagi atau tunggu waktu habis!`,
    
    // General Error & Loading State
    loading: `${branding.emoji.loading} *PROSESING CORE...* Mohon tunggu sejenak, Kernel sedang bekerja... ⚡`,
    error: `${branding.emoji.error} *KERNEL ERROR!* Terjadi kegagalan internal pada sistem. Log telah dikirim ke Owner.`,
};

/**
 * Menghasilkan teks salam selamat datang dinamis
 */
export function welcomeMessage(pushName, groupName) {
    return `⌬ *SISTEM DISETUJUI* ⌬\n\nHalo *${pushName}* 👋\nSelamat bergabung di *${groupName}*.\n\nSemoga betah dan patuhi peraturan grup yang ada! ✨${branding.watermark}`;
}

// Menjaga integritas data (Immutable)
export const systemBranding = branding;
Object.freeze(branding);
Object.freeze(systemResponses);