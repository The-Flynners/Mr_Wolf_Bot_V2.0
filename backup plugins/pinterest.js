/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * plugins/DOWNLOAD/pinterest.js - Pinterest Search & Downloader Murni Tanpa API (ESM Murni)
 */

import { logCustom } from "../../lib/logger.js";
import { startLoading, withLimit } from '../../lib/utils.js';
import axios from 'axios';

export const config = {
    command: ["pinterest", "pin"],
    owner: false,
    group: false,
    admin: false,
    botAdmin: false
};

async function sendMessageWithQuote(sock, remoteJid, message, text) {
    await sock.sendMessage(remoteJid, { text }, { quoted: message });
}

/**
 * Main Handler Engine Pinterest V2
 */
export async function handle(sock, m) {
    let kataKunciRaw = m.args.slice(1).join(' ').trim();

    // 1. Validasi Input Awal Pengguna
    if (!kataKunciRaw || kataKunciRaw.length === 0) {
        return sendMessageWithQuote(
            sock,
            m.remoteJid,
            m.msg,
            `_⚠️ Format Penggunaan Salah!_\n\n` +
            `_💬 Contoh Judul:_ _*.${m.command} kamar aesthetic mewah*_\n` +
            `_💬 Contoh Link:_ _*.${m.command} https://pin.it/xxxx*_\n\n` +
            `_💡 Informasi Fitur:_ \n` +
            `• Fitur pencarian kata kunci memotong *1 limit*.\n` +
            `• Fitur download langsung via link memotong *1 limit*.`
        );
    }

    try {
        let biayaLimit = 1; // Menetapkan biaya operasional Pinterest sebesar 1 limit
        const isLink = /pinterest\.com|pin\.it/i.test(kataKunciRaw);

        // Bungkus alur utama dengan helper 'withLimit'
        await withLimit(sock, m, biayaLimit, async () => {

            // Memulai Interseptor Animasi Jam Berurutan
            const loader = await startLoading(sock, m);

            if (isLink) {
                // ==========================================
                // JALUR AKSI 1: DIRECT PINTEREST DOWNLOADER
                // ==========================================
                logCustom("INFO", `Direct download pinterest terdeteksi untuk URL: ${kataKunciRaw}`);
                
                try {
                    // Penyamaran User-Agent agar tidak diblokir system Pinterest
                    const response = await axios.get(kataKunciRaw, {
                        headers: {
                            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36',
                            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
                        }
                    });

                    const html = response.data;
                    let mediaUrl = null;

                    // Mencari URL gambar original resolusi tinggi dalam data JSON tersembunyi
                    const imageMatch = html.match(/"images":\s*\{\s*"originals":\s*\{\s*"url":\s*"([^"]+)"/);
                    if (imageMatch && imageMatch[1]) {
                        mediaUrl = imageMatch[1];
                    } else {
                        // Jalur alternatif ekstraksi Video jika yang dimasukkan link video Pinterest
                        const videoMatch = html.match(/"video_list":\s*\{\s*"V_720P":\s*\{\s*"url":\s*"([^"]+)"/);
                        if (videoMatch && videoMatch[1]) mediaUrl = videoMatch[1];
                    }

                    if (!mediaUrl) {
                        await loader.stop("❌");
                        throw new Error("Gagal mengekstrak media. Struktur Pinterest telah diperbarui atau link privat.");
                    }

                    // Deteksi apakah berkas berupa video atau gambar
                    const isVideo = mediaUrl.includes('.mp4');

                    await sock.sendMessage(
                        m.remoteJid,
                        {
                            [isVideo ? 'video' : 'image']: { url: mediaUrl },
                            caption: `📌 *PINTEREST DOWNLOADER*\n\n🔗 *Source Link:* ${kataKunciRaw}`
                        },
                        { quoted: m.msg }
                    );

                    await loader.stop("✅"); // Sukses total

                } catch (errScrap) {
                    await loader.stop("❌");
                    throw new Error(`Gagal memproses link secara lokal: ${errScrap.message}`);
                }

            } else {
                // ==========================================
                // JALUR AKSI 2: PINTEREST SEARCH (KATA KUNCI)
                // ==========================================
                logCustom("INFO", `Menjalankan pencarian gambar Pinterest untuk: "${kataKunciRaw}"`);

                try {
                    // Melakukan pencarian langsung ke halaman search mobile Pinterest
                    const searchUrl = `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(kataKunciRaw)}`;
                    const response = await axios.get(searchUrl, {
                        headers: {
                            'User-Agent': 'Mozilla/5.0 (Linux; Android 10; SM-G960F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Mobile Safari/537.36'
                        }
                    });

                    const html = response.data;
                    
                    // Regex global menangkap semua tautan gambar berekstensi .jpg milik CDN Pinterest 
                    const imageLinks = html.match(/https:\/\/i\.pinimg\.com\/736x\/[a-f0-9\/]+\.jpg/g);

                    if (!imageLinks || imageLinks.length === 0) {
                        await loader.stop("❌");
                        throw new Error(`Gambar untuk "${kataKunciRaw}" tidak ditemukan.`);
                    }

                    // Mengambil 1 hasil gambar secara acak dari kumpulan array terdeteksi
                    const gambarAcak = imageLinks[Math.floor(Math.random() * imageLinks.length)];

                    await sock.sendMessage(
                        m.remoteJid,
                        {
                            image: { url: gambarAcak },
                            caption: `🖼️ *PINTEREST SEARCH*\n\n🔎 *Hasil Pencarian:* ${kataKunciRaw}`
                        },
                        { quoted: m.msg }
                    );

                    await loader.stop("✅"); // Sukses total

                } catch (errSearch) {
                    await loader.stop("❌");
                    throw new Error(`Gagal mencari gambar secara lokal: ${errSearch.message}`);
                }
            }
        });

    } catch (errorOuter) {
        logCustom("ERROR", `Eror fatal pada core pinterest engine: ${errorOuter.message}`);
        await sendMessageWithQuote(sock, m.remoteJid, m.msg, `❌ Terjadi Kesalahan: ${errorOuter.message}`);
    }
}