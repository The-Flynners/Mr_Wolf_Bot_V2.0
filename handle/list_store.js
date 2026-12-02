/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * handle/list_store.js - No-Prefix Local Store Responder (ESM Murni)
 */

import { systemBranding } from '../strings.js';

export async function handleListStore(sock, m) {
    if (!m.isGroup) return;

    const incomingChat = m.fullText.toLowerCase().trim();

    // Saringan kata kunci statis (Dapat diekspansi untuk membaca dari tabel database store di kemudian hari)
    if (incomingChat === 'list' || incomingChat === 'menu toko') {
        const menuToko = `🏪 ⌬ *WOLF STORE - DAFTAR LAYANAN* ⌬ 🏪\n${systemBranding.divider}\n\n` +
            `📦 *PRODUK DIGITAL:*\n` +
            `┌  • .sewabot → Menyewa sistem robot v2\n` +
            `├  • .premium  → Upgrade hak akses limitasi\n` +
            `└  • .topup    → Pengisian saldo ekonomi game\n\n` +
            `💳 *METODE PEMBAYARAN:*\n` +
            `• Silakan ketik *payment* untuk melihat instruksi transaksi otomatis.${systemBranding.watermark}`;
        
        return await m.reply(menuToko);
    }

    if (incomingChat === 'payment' || incomingChat === 'bayar') {
        const paymentText = `💳 ⌬ *WOLF CORE AUTOMATED PAYMENT* ⌬ 💳\n${systemBranding.divider}\n\n` +
            `📱 *E-WALLET & QRIS:*\n` +
            `• QRIS All Payment (Ketik *.qris* untuk menampilkan kode gambar)\n` +
            `• DANA / OVO / GOPAY: *08xxxxxxxxxx*\n\n` +
            `⚠️ *PERINGATAN:* Selalu kirimkan bukti transfer yang sah kepada Owner setelah melakukan transaksi transaksi! 💅`;
        
        return await m.reply(paymentText);
    }
}