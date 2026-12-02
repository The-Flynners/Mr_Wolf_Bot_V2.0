/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * wolf-core.js - Main Engine with Winston Logger Integration, Game Interceptor & Outbound Logger (ESM Murni)
 */

import { DisconnectReason } from '@whiskeysockets/baileys';
import qrcode from 'qrcode-terminal';
import { serialize } from './lib/serialize.js';
import { handler } from './lib/handler.js';
import { Boom } from '@hapi/boom';
import chalk from 'chalk';

// 📡 INTEGRASI SUBSISTEM LOGGER WINSTON BARU 🚀
import { logCustom, info, error, warn } from './lib/logger.js';

// Impor sessionManager dari file database game Anda demi validasi status aktif 🎯
import { sessionManager } from './database/game_sessions.js'; 

/**
 * Mengikat event handler Baileys ke soket koneksi utama
 * @param {import('@whiskeysockets/baileys').WASocket} sock 
 * @param {Function} restartConnection 
 */
export function configureCoreEngine(sock, restartConnection) {
    
    // =====================================================================
    // 📡 OUTBOUND LOG INTERCEPTOR: MONKEY PATCH FOR INTEGRATED RESPONSES 🚀
    // =====================================================================
    const originalSendMessage = sock.sendMessage.bind(sock);
    sock.sendMessage = async (jid, content, options = {}) => {
        // 1. Eksekusi pengiriman pesan asli terlebih dahulu tanpa pembungkus yang berisiko
        const result = await originalSendMessage(jid, content, options);
        
        // 2. Jalankan logging secara terpisah (Asynchronous Fire-and-Forget)
        // Kita gunakan try-catch di dalam sini agar jika logging gagal, pesan tetap terkirim
        (async () => {
            try {
                const responseType = Object.keys(content).find(key => 
                    ['text', 'audio', 'video', 'image', 'document', 'sticker', 'location', 'react', 'viewOnceMessage', 'viewOnceMessageV2'].includes(key)
                ) || "media/other";

                const cleanJid = jid.split('@')[0];
                logCustom('RESPONSE', `Bot mengirim ${responseType.toUpperCase()} ke [${cleanJid}]`);
            } catch (loggingErr) {
                // Logging error tidak akan mengganggu pesan utama
            }
        })();

        return result;
    };
    // =====================================================================
    
    // --- 1. EVENT: PEMBARUAN KONEKSI (CONNECTION UPDATE) ---
    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;
        if (qr) {
            warn('Sesi kredensial kosong. Silakan pindai kode QR berikut untuk menghubungkan:');
            qrcode.generate(qr, { small: true }); 
        }
        if (connection === 'close') {
            const statusCode = new Boom(lastDisconnect?.error)?.output?.statusCode;
            warn(`Koneksi ditutup dengan status code: ${statusCode}`);
            if (statusCode === DisconnectReason.loggedOut) {
                error('Perangkat keluar dari sesi. Silakan hapus folder auth_info dan scan ulang.');
            } else {
                info('Mencoba menghubungkan kembali... 🔄');
                restartConnection();
            }
        } else if (connection === 'open') {
            // Menggunakan format log terpusat Winston
            info(`${chalk.green('[✔]')} Mr_Wolf_Bot BERHASIL TERHUBUNG LALAP!`);
        }
    });

    // --- 2. EVENT: KREDENSIAL DIPERBARUI ---
    sock.ev.on('creds.update', sock.ev.flush || (() => {}));

    // --- 3. EVENT: PESAN MASUK & RAWPAYLOAD INTERCEPTOR SELECTIVE ---
    sock.ev.on('messages.upsert', async (chatUpdate) => {
        try {
            if (chatUpdate.type !== 'notify') return;
            const rawMessage = chatUpdate.messages[0];
            if (!rawMessage || !rawMessage.message) return;

            // Lakukan serialisasi objek 'm'
            const m = await serialize(sock, chatUpdate);
            if (!m) return; 

            // =====================================================================
            // 🛡️ IDENTITY DEBUGGER & INTERCEPTOR BRIDGE
            // =====================================================================
            logCustom('DEBUG', `Identity: Sender=${m.sender} | isOwner=${m.isOwner}`);
            
            // Ekstraksi payload pesan ter-filter demi debug visual Winston
            let msgContent = rawMessage.message;
            const type = Object.keys(msgContent)[0];
            if (type === 'viewOnceMessageV2' || type === 'viewOnceMessage') {
                msgContent = msgContent[type].message;
            }

            // Alirkan sinyal deteksi via log kustom Winston [DEBUG]
            logCustom('DEBUG', `Pesan baru terdeteksi!\n${JSON.stringify(msgContent, null, 2)}`);

            // Jika ada command resmi berprefix, catat log eksekusinya
            if (m.prefix && m.command) {
                const argsInfo = m.args.length > 1 ? ` dengan argumen: ${m.args.slice(1).join(' ')}` : '';
                logCustom('EXEC', `Menjalankan command: ${m.command}${argsInfo}`);
            }

            // JALUR MUTLAK: Alirkan seluruh tipe pesan (berprefix maupun no-prefix) 
            // langsung menuju Central Router Handler tanpa filter pencegatan lokal.
            await handler(sock, m);
            // =====================================================================

        } catch (err) {
            // Eror internal otomatis diarsipkan Winston ke database/error.log
            error('Terjadi kegagalan fatal saat memproses pesan masuk di internal event loop.', err);
            console.error(err); 
        }
    });
}