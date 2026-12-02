/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * plugins/TOOLS/rvo.js - Native RVO Interceptor
 */

import { startLoading } from '../../lib/utils.js';

// 1. Ekspor config sebagai const, bukan default
export const config = {
    command: ['rvo'],
    owner: true,
    group: false,
    admin: false,
    botAdmin: false
};

// 2. Ekspor handle sebagai const/function, bukan default
export async function handle(sock, m) {
  try {
    // Jalur akses berdasarkan log DEBUG yang baru:
    // m.msg -> message -> extendedTextMessage -> contextInfo -> quotedMessage
    const quoted = m.msg?.message?.extendedTextMessage?.contextInfo?.quotedMessage || 
                   m.msg?.contextInfo?.quotedMessage;
    
    if (!quoted) {
      return await m.reply("❌ *INPUT ERROR:* Tidak ada pesan yang dikutip! (Struktur quote tidak ditemukan)");
    }

    // Cari kunci media (imageMessage/videoMessage)
    const mediaType = Object.keys(quoted).find(k => k.includes('Message'));
    const mediaContent = quoted[mediaType];

    if (!mediaContent) {
      return await m.reply("❌ *INPUT ERROR:* Pesan yang dikutip bukan media (foto/video)!");
    }

    // Validasi flag viewOnce (Log Anda menunjukkan ini ada di mediaContent)
    if (mediaContent.viewOnce !== true) {
      return await m.reply("⚠️ *SISTEM:* Pesan ini bukan media sekali lihat (View Once)!");
    }

    const loader = await startLoading(sock, m);

    // Persiapan download
    m.type = mediaType;
    m.content = mediaContent;
    
    // Gunakan fungsi download dari serialize.js
    const buffer = await m.download();

    // Kirim media
    await sock.sendMessage(m.remoteJid, {
        [mediaType.replace('Message', '')]: buffer
    }, { quoted: m.msg });

    await loader.stop("✅");
  } catch (error) {
    console.error('Kesalahan saat memproses Rvo:', error);
    await m.reply(`💥 *KERNEL ERROR:* ${error.message}`);
  }
}