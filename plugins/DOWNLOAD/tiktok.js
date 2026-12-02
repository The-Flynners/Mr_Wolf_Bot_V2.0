/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * plugins/DOWNLOAD/tiktok.js - TikTok Local Server Downloader (ESM Murni)
 */

import axios from 'axios';
import { tiktok } from '../../lib/scrape/tiktok.js'; 
import { logger, startLoading, withLimit } from '../../lib/utils.js'; // Mengimpor helper withLimit terpusat
import { systemResponses } from '../../strings.js';

export const config = {
    command: ['tt', 'tiktok'],
    owner: false,
    group: false,
    admin: false,
    botAdmin: false
};

export async function handle(sock, m) {
    const kataKunci = m.body.trim();

    if (!kataKunci) {
        return await m.reply(
            `_⚠️ Format Penggunaan Salah!_\n\n` +
            `_💬 Contoh:_ _*${m.prefix}${m.command} https://vm.tiktok.com/xxxxxx/*_`
        );
    }

    const tikTokRegex = /(https?:\/\/(?:www\.|vm\.|vt\.)?tiktok\.com\/[^\s]+)/i;
    const matchUrl = tikTokRegex.exec(kataKunci);
    
    if (!matchUrl) {
        return await m.reply('❌ URL yang Anda masukkan tidak valid. Pastikan tautan berasal murni dari TikTok!');
    }

    const validLink = matchUrl[0];
    const biayaLimit = 3; // Sesuai permintaan Anda: Biaya dipatok -3 limit karena kualitas tinggi

    // Bungkus seluruh alur eksekusi dengan helper 'withLimit' menggunakan 'await'
    await withLimit(sock, m, biayaLimit, async () => {
        
        // 1. Inisialisasi Reaksi Jam Pasir Berputar Berurutan
        const loader = await startLoading(sock, m);

        try {
            const response = await tiktok(validLink);
            if (!response || !response.no_watermark) {
                throw new Error('Engine gagal mengekstraksi tautan video tanpa watermark.');
            }

            const downloadRes = await axios.get(response.no_watermark, {
                responseType: 'arraybuffer',
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
                }
            });
            
            const videoBuffer = Buffer.from(downloadRes.data, 'binary');

            if (videoBuffer.length > 40 * 1024 * 1024) {
                throw new Error('Ukuran video terlalu besar (melebihi batas regulasi lokal server 40MB).');
            }

            const captionText = `🎬 *TIKTOK DOWNLOADER*\n\n📌 *Deskripsi:* ${response.title || 'No Title'}\n🔗 *Source:* ${validLink}`;

            await sock.sendMessage(m.remoteJid, {
                video: videoBuffer,
                mimetype: 'video/mp4',
                caption: captionText
            }, { quoted: m.msg });

            // 2. Sukses Total: Hentikan animasi loop jam dan ganti jadi centang hijau
            await loader.stop("✅");

        } catch (error) {
            // 3. Gagal/Crash: Hentikan animasi loop jam dan ganti jadi silang merah
            await loader.stop("❌");
            logger.error(`Kegagalan pemrosesan media TikTok server-side pada perintah [${m.command}]:`, error);
            await m.reply(`${systemResponses.error}\n\n*Log Server:* ${error.message}`);
        }
    });
}