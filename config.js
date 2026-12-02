/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * config.js - Global System Configuration (ESM Murni)
 */

// Daftar JID Owner (Gunakan format murni nomor@s.whatsapp.net)
export const ownerJids = [
    "71520265187339",
    "106898028273749"
];

// Pengaturan Utama Bot
export const botSettings = {
    botName: '⌬ Mr. Wolf v2 ⌬',
    ownerName: 'Arsitek Utama',
    browserName: 'Mac OS', // Mengikuti arsitektur Launcher Mac OS Desktop ID
    browserType: 'Desktop',
    defaultPrefix: '.', // Dipakai jika regex di serializer membutuhkan fallback
    globalPrefixes: /^[°•π÷×¶∆£¢€¥®™✓_=|~!?@#$%^&*.©^]/gi
};

// Integrasi API & Pihak Ketiga (Steril & Siap Pakai)
export const apiKeys = {
    gemini: process.env.GEMINI_API_KEY || 'AIzaSyYourGeminiKeyHere',
};

// Sistem Ekonomi & Batasan Game (RAM-Friendly)
export const economySettings = {
    startingMoney: 5000,
    startingLimit: 0,
    dailyClaimAmount: 1000,
    maxWarningCount: 3 // Batas maksimal Anti-Badword/Spam sebelum auto-kick
};

// Pembekuan objek secara natif demi keamanan runtime (Mencegah modifikasi ilegal saat engine berjalan!)
Object.freeze(ownerJids);
Object.freeze(botSettings);
Object.freeze(apiKeys);
Object.freeze(economySettings);