/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * lib/handler.js - Cleaned Router & Middleware (Fixed Pathing)
 */

import { systemResponses } from '../strings.js'; 
import { group as groupLogic } from './group.js';
import { chatManager } from './chatManager.js';
import { logger } from './utils.js';
import { handle as petGachaHandler } from '../handle/GAMES/petgacha.js';
import { handleAutoResponse } from '../handle/auto_response.js';
import { handleListStore } from '../handle/list_store.js';

export async function handler(sock, m) {
    if (!m || !m.remoteJid) return;

    try {
        chatBufferPushAndLock(m);

         // 1. JALUR GAME (GATEKEEPER)
        // Hanya hentikan proses jika ini adalah input angka (bukan command)
        const isGameHandled = await petGachaHandler(sock, m);
        
        // PENTING: Hanya return jika game benar-benar menangani pesan tersebut 
        // sebagai input sesi (bukan command awal)
        if (isGameHandled && !m.command) return;

        // 2. Jalankan middleware lainnya
        await handleAutoResponse(sock, m);
        await handleListStore(sock, m);

        if (!m.prefix || !m.command) return;

        const plugin = global.plugins.get(m.command);
        if (!plugin) return; 

        const { config } = plugin;
        
        // --- MIDDLEWARE VALIDASI ---
        if (config.owner && !m.isOwner) return await m.reply(systemResponses.ownerOnly);
        if (config.group && !m.isGroup) return await m.reply(systemResponses.groupOnly);

        if (m.isGroup) {
            const groupMetadata = await sock.groupMetadata(m.remoteJid).catch(() => ({}));
            const participants = groupMetadata.participants || [];
            const botId = sock.user.id.split(':')[0] + '@s.whatsapp.net';
            const isBotAdmin = participants.find(p => p.id === botId)?.admin;
            const senderData = participants.find(p => p.id === m.sender);
            const isUserAdmin = senderData ? (senderData.admin === 'admin' || senderData.admin === 'superadmin') : false;

            const dbGroup = await groupLogic.ensureGroupExists(m.remoteJid);
            if (dbGroup.mute && !m.isOwner) return;

            if (config.admin && !isUserAdmin && !m.isOwner) return await m.reply(systemResponses.adminOnly);
            if (config.botAdmin && !isBotAdmin) return await m.reply(systemResponses.botAdmin);
        }

        // Eksekusi plugin utama
        await plugin.handle(sock, m);

    } catch (error) {
        logger.error(`Kegagalan internal pada jalur router: [${m.command || 'GAME_INPUT'}]`, error);
        await m.reply(systemResponses.error);
    }
}

function chatBufferPushAndLock(m) {
    try { chatManager.push(m); } catch (err) { logger.error('Chat buffer error', err); }
}