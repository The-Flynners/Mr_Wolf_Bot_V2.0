/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * plugins/GROUP/me2.js - Profile dengan Auto-Detection (Owner/Admin/Member)
 */

import { users } from '../../lib/users.js';
import { ownerJids } from '../../config.js'; // Ambil langsung dari config

export const config = {
    command: ['me2','me'],
    group: true
};

export async function handle(sock, m) {
    const user = await users.ensureUserExists(m.sender, m.pushName);
    
    // 1. Ambil nomor pengirim bersih (tanpa @s.whatsapp.net)
    const senderNumber = m.sender.split('@')[0];
    
    // 2. Cek Owner (Cocokkan dengan daftar di config.js)
    const isOwner = ownerJids.includes(senderNumber);
    
    // 3. Cek Admin
    const metadata = await sock.groupMetadata(m.remoteJid);
    const participant = metadata.participants.find(p => p.id === m.sender);
    const isAdmin = participant?.admin !== null; 
    
    // 4. Hierarki Role
    let roleJabatan = 'User';
    if (isOwner) {
        roleJabatan = '👑 Owner';
    } else if (isAdmin) {
        roleJabatan = '🛡️ Admin';
    }
    
    const personal = user.personal || 'Belum diatur'; 
    
    const teksProfil = `
╭─── _*MY PROFILE*_ 
├────
│ Level    : *${user.level || 1}*
│ Limit    : *${user.limit_count || 0}*
│ Money    : *${user.money || 0}*
│ Role     : *${roleJabatan}*
│ Personal : *${personal}*
╰────────────────────────
    `.trim();
    
    await m.reply(teksProfil);
}