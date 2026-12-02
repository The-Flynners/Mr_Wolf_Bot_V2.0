/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * plugins/ADMIN/promote.js - Member Promotion
 */

export const config = {
    command: ['promote'],
    admin: true,
    group: true
};

export async function handle(sock, m) {
    // 1. Ambil target dengan cara yang lebih aman
    // Cek di m.mentionedJid, jika kosong cek m.quoted.sender
    let target = m.mentionedJid && m.mentionedJid.length > 0 ? m.mentionedJid[0] : null;
    
    if (!target && m.quoted) {
        target = m.quoted.sender;
    }

    if (!target) {
        return await m.reply("❌ *Tag orang yang ingin dipromote atau reply pesannya, Bos!*");
    }

    try {
        // 2. Eksekusi promote
        await sock.groupParticipantsUpdate(m.remoteJid, [target], "promote");
        await m.reply(`✅ *BERHASIL!* Member tersebut sekarang sudah menjadi Admin.`);
    } catch (e) {
        console.error(e); // Log error asli untuk debug
        await m.reply("⚠️ *GAGAL!* Pastikan bot sudah menjadi admin dan target belum menjadi admin.");
    }
}