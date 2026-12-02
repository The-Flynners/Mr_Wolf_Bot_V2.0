/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * lib/serialize.js - Native Message Parser / Serializer with Privilege Identity Injection
 */

import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import { botSettings, ownerJids } from '../config.js';
import chalk from 'chalk'; // Penting: Menghindari ReferenceError

export async function serialize(sock, raw) {
    // ... (kode awal)
    const msg = raw.messages[0];
    if (!msg.message) return null;

    // DETEKSI VIEW ONCE (Simpan statusnya sebelum dibongkar!)
    const isViewOnce = !!(msg.message.viewOnceMessage || msg.message.viewOnceMessageV2);

    let type = Object.keys(msg.message).find(
        key => key !== 'messageContextInfo' && key !== 'senderKeyDistributionMessage'
    );
    
    if (type === 'viewOnceMessageV2' || type === 'viewOnceMessage') {
        msg.message = msg.message[type].message;
        type = Object.keys(msg.message).find(key => key !== 'messageContextInfo');
    }

    const content = msg.message[type];
    const remoteJid = msg.key.remoteJid;
    const isGroup = remoteJid.endsWith('@g.us');
    
    // Identifikasi Pengirim
    const sender = isGroup ? msg.key.participant : remoteJid;

    // ... (kode ekstraksi fullText tetap sama)
    let fullText = '';
    if (type === 'conversation') fullText = msg.message.conversation;
    else if (type === 'extendedTextMessage') fullText = msg.message.extendedTextMessage.text;
    else if (type === 'imageMessage' || type === 'videoMessage') fullText = content?.caption;
    // ... dst

    fullText = typeof fullText === 'string' ? fullText.trim() : '';

    const prefixMatch = botSettings.globalPrefixes.exec(fullText);
    botSettings.globalPrefixes.lastIndex = 0; 
    const prefix = prefixMatch ? prefixMatch[0] : '';
    const cleanText = prefix ? fullText.slice(prefix.length).trim() : fullText;
    const args = cleanText.split(/\s+/).filter(arg => arg.length > 0);
    const command = args.length > 0 ? args[0].toLowerCase() : '';

    // =====================================================================
    // 🛡️ REFINED IDENTITY MAPPING (Scope-Safe)
    // =====================================================================
    // 1. Definisikan variabel dengan 'const' agar tidak bocor
    const normalizedSender = sender.replace(/\D/g, ''); 
    
    // 2. Lakukan pengecekan owner
    const isOwner = ownerJids.some(jid => {
        const normalizedOwner = String(jid).replace(/\D/g, '');
        return normalizedOwner.length > 0 && normalizedSender === normalizedOwner;
    });

    // 3. Log debug menggunakan variabel yang benar
    console.log(`[DEBUG] SenderRaw: ${sender} | Normalized: ${normalizedSender} | isOwner: ${isOwner}`);
    // =====================================================================

    const m = {
        id: msg.key.id,
        remoteJid,
        isGroup,
        sender,
        isOwner, 
        pushName: msg.pushName || 'Wolf User',
        type,
        msg,
        content,
        fullText,
        prefix,
        command,
        args,
        isViewOnce,
        body: cleanText,
        
        reply: async (text) => {
            const response = typeof text === 'string' ? { text } : text;
            return sock.sendMessage(remoteJid, response, { quoted: msg });
        },

        download: async () => {
            // Kita ambil dari 'content' dan 'type' yang sudah didefinisikan di atas (local scope)
            // Ini jauh lebih stabil daripada mengakses 'm' yang belum selesai dibuat
            let targetContent = content;
            let targetType = type;

            // Jika ada pesan yang di-quote, kita arahkan targetnya ke sana
            const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
            if (quoted) {
                const quotedType = Object.keys(quoted).find(k => k.includes('Message'));
                if (quotedType) {
                    targetContent = quoted[quotedType];
                    targetType = quotedType;
                }
            }

            if (!targetContent) throw new Error('Kernel Error: Media tidak ditemukan!');

            const stream = await downloadContentFromMessage(
                targetContent, 
                targetType.replace('Message', '')
            );
            
            let buffer = Buffer.from([]);
            for await (const chunk of stream) {
                buffer = Buffer.concat([buffer, chunk]);
            }
            return buffer;
        }
   };

    return m;
}