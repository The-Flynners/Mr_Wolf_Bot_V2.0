import { dbQuery } from '../lib/database.js';
import { economySettings } from '../config.js';

export const afkStore = new Map();

export async function handleAutoResponse(sock, m) {
    // Validasi dasar agar tidak memproses pesan kosong atau dari bot sendiri
    if (!m || !m.sender) return;

    const now = Date.now();

    // --- A. LOGIKA OTONOM: PENDETEKSI STATUS AFK ---
    if (afkStore.has(m.sender)) {
        const afkData = afkStore.get(m.sender);
        const duration = now - afkData.timestamp;
        afkStore.delete(m.sender);
        
        const seconds = Math.floor(duration / 1000);
        await sock.sendMessage(m.remoteJid, { 
            text: `✨ *SISTEM KEMBALI:* @${m.sender.split('@')[0]} telah aktif kembali di obrolan setelah AFK selama *${seconds} detik*. Welcome back!`,
            mentions: [m.sender]
        });
    }

    if (m.isGroup && m.msg?.message?.extendedTextMessage?.contextInfo?.mentionedJid) {
        const mentions = m.msg.message.extendedTextMessage.contextInfo.mentionedJid;
        for (const jid of mentions) {
            if (afkStore.has(jid)) {
                const data = afkStore.get(jid);
                await sock.sendMessage(m.remoteJid, {
                    text: `⚠️ *PENGGUNA SEDANG AFK:* Jangan diganggu, Kawan! Dia meninggalkan pesan:\n💬 "${data.reason}"`,
                    contextInfo: { mentionedJid: [jid] }
                });
            }
        }
    }

    // --- B. LOGIKA OTONOM: ANTI-BADWORD MODERASI ---
    if (m.isGroup && m.fullText) {
        // Menggunakan dbQuery.get karena hanya mengambil 1 record grup
        const groupSettings = dbQuery.get('SELECT antibadword FROM groups WHERE jid = ?', [m.remoteJid]); 
        
        if (groupSettings?.antibadword === 1) {
            // Menggunakan dbQuery.all karena mengambil array list kata kasar
            const badwords = dbQuery.all('SELECT word FROM badwords WHERE group_jid = ?', [m.remoteJid]);
            const textLower = m.fullText.toLowerCase();

            const isTriggered = badwords.some(b => textLower.includes(b.word.toLowerCase()));
            
            if (isTriggered) {
                // Menggunakan dbQuery.run untuk memanipulasi/update data
                dbQuery.run('UPDATE users SET warning_count = warning_count + 1 WHERE jid = ?', [m.sender]);
                
                // Ambil status peringatan terupdate
                const user = dbQuery.get('SELECT warning_count FROM users WHERE jid = ?', [m.sender]);

                if (user && user.warning_count >= economySettings.maxWarningCount) {
                    await sock.sendMessage(m.remoteJid, { 
                        text: `🚨 *BATAS PELANGGARAN TERLEWATI!* @${m.sender.split('@')[0]} mengabaikan peringatan sistem. Mengeluarkan anggota... 🚀`, 
                        mentions: [m.sender] 
                    });
                    await sock.groupParticipantsUpdate(m.remoteJid, [m.sender], 'remove');
                    
                    // Reset poin pelanggaran setelah user dikeluarkan
                    dbQuery.run('UPDATE users SET warning_count = 0 WHERE jid = ?', [m.sender]);
                } else if (user) {
                    await sock.sendMessage(m.remoteJid, { 
                        text: `⚠️ *PERINGATAN DIKELUARKAN!* Hindari penggunaan kata kotor di grup ini.\nStatus Peringatan: [ ${user.warning_count} / ${economySettings.maxWarningCount} ]`, 
                        mentions: [m.sender] 
                    });
                }
            }
        }
    }
}