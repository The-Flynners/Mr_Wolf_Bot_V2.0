/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * plugins/DOWNLOAD/youtube.js - YouTube Downloader Engine with Pipe Parser (ESM Murni)
 */

import { logCustom } from "../../lib/logger.js";
import { exec } from "child_process";
import fs from 'fs';
import path from "path";
import yts from "yt-search";
import { startLoading, withLimit } from '../../lib/utils.js'; // Mengimpor helper withLimit

export const config = {
    command: ["ytmp3", "ytmp4", "play", "ytsearch"],
    owner: false,
    group: false,
    admin: false,
    botAdmin: false
};

async function sendMessageWithQuote(sock, remoteJid, message, text) {
    await sock.sendMessage(remoteJid, { text }, { quoted: message });
}

/**
 * Main Handler Engine YouTube V2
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
            `_💬 Contoh Link:_ _*.${m.command} https://www.youtube.com/watch?v=xxxx*_\n` +
            `_💬 Contoh Judul:_ _*.${m.command} Stereo Love slowed+reverb | rendah*_\n\n` +
            `_💡 Opsi Kualitas Audio (Khusus .ytmp3 / .play):_\n` +
            `• Tambahkan *| rendah* untuk kualitas hemat (64kbps)\n` +
            `• Tambahkan *| sedang* untuk kualitas standar (128kbps)\n` +
            `• Tanpa keterangan otomatis kualitas tertinggi (320kbps) 🎧`
        );
    }

    try {
        // =====================================================================
        // 🎛️ INGENIOUS PIPE PARSER: DETEKSI BITRATE VIA REGEX TOLERAN SPASI
        // =====================================================================
        let audioQualityValue = "0"; // Default: Terbaik (320kbps)
        let labelKualitas = "Tinggi (320kbps) 🎧";
        let kataKunci = kataKunciRaw;
        let biayaLimit = 0; // Inisialisasi awal variabel biaya limit

        if (m.command === "ytmp3" || m.command === "play") {
            // Regex memburu simbol "|" diikuti kata "rendah" tanpa peduli jumlah spasi
            if (/\|\s*rendah/i.test(kataKunciRaw)) {
                audioQualityValue = "9"; 
                labelKualitas = "Rendah / Hemat (64kbps) 📉";
                kataKunci = kataKunciRaw.replace(/\|\s*rendah/i, "").trim();
                biayaLimit = 0; // Sesuai rencana Anda: kualitas rendah gratis (0 limit)
            } 
            // Regex memburu simbol "|" diikuti kata "sedang" tanpa peduli jumlah spasi
            else if (/\|\s*sedang/i.test(kataKunciRaw)) {
                audioQualityValue = "5"; 
                labelKualitas = "Sedang / Standar (128kbps) 📻";
                kataKunci = kataKunciRaw.replace(/\|\s*sedang/i, "").trim();
                biayaLimit = 1; // Kualitas sedang memotong 1 limit
            }
            // Jika tanpa parameter pipe, otomatis masuk ke kualitas tinggi
            else {
                biayaLimit = 2; // Kualitas tinggi memotong 2 limit
            }
        } else if (m.command === "ytmp4") {
            biayaLimit = 2; // Menetapkan biaya download video (.ytmp4) sebesar 2 limit
        } else if (m.command === "ytsearch") {
            biayaLimit = 0; // Fitur pencarian list (.ytsearch) gratis tanpa biaya limit
        }
        // =====================================================================

        // Bungkus seluruh alur utama dengan helper 'withLimit' menggunakan 'await'
        await withLimit(sock, m, biayaLimit, async () => {

            // Inisialisasi Loader Interseptor Pengganti Reaksi Statis (Memulai Loop Jam Berurutan)
            const loader = await startLoading(sock, m);

            // ==========================================
            // JALUR AKSI 1: YOUTUBE SEARCH (ytsearch)
            // ==========================================
            if (m.command === "ytsearch") {
                logCustom("INFO", `Menjalankan pencarian list untuk: "${kataKunci}"`);
                const hasilCari = await yts(kataKunci);
                const daftarVideo = hasilCari.videos.slice(0, 5); 

                if (daftarVideo.length === 0) {
                    await loader.stop("❌"); // Hentikan loop jam dan beri reaksi silang jika nihil
                    throw new Error("Hasil pencarian kosong.");
                }

                let teksHasil = `🔍 *YOUTUBE SEARCH RESULTS*\n\n_Kata Kunci: ${kataKunci}_\n\n`;
                daftarVideo.forEach((vid, index) => {
                    teksHasil += `*${index + 1}. ${vid.title}*\n`;
                    teksHasil += `⏱️ _Durasi:_ ${vid.timestamp} | 👁️ _Views:_ ${vid.views.toLocaleString()}\n`;
                    teksHasil += `🔗 _Link:_ ${vid.url}\n\n`;
                });

                teksHasil += `_💡 Tip: Kamu bisa salin link di atas lalu gunakan perintah .ytmp3 atau .ytmp4 untuk mengunduh!_`;
                
                await loader.stop("✅"); // Hentikan loop jam dan kunci menjadi centang hijau sebelum kirim data
                await sendMessageWithQuote(sock, m.remoteJid, m.msg, teksHasil);
                return; 
            }

            // ==========================================
            // LOGIKA PARSING DAN IDENTIFIKASI URL/JUDUL
            // ==========================================
            let videoUrl = kataKunci;
            let judulLaguFallback = kataKunci;

            const isLink = /youtube\.com|youtu\.be/i.test(kataKunci);

            if (!isLink) {
                logCustom("INFO", `Mencari video tunggal untuk kata kunci: "${kataKunci}"`);
                const hasilCariTunggal = await yts(kataKunci);
                const videoPertama = hasilCariTunggal.videos[0];
                
                if (!videoPertama) {
                    await loader.stop("❌"); // Stop animasi loop jika video tidak ditemukan
                    throw new Error("Video atau musik tidak ditemukan.");
                }
                videoUrl = videoPertama.url;
                judulLaguFallback = videoPertama.title;
            } else {
                videoUrl = kataKunci.split(/\s+/)[0];
                logCustom("INFO", `Direct download terdeteksi menggunakan link: ${videoUrl}`);
            }

            // Kombinasi nama berkas temporal Linux steril
            const namaFileUnik = `yt_native_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
            const fileOutputMp3 = path.join("/tmp", `${namaFileUnik}.mp3`);
            const fileOutputMp4 = path.join("/tmp", `${namaFileUnik}.mp4`);

            // ==========================================
            // 🎛️ JALUR AKSI 2: DOWNLOAD AUDIO (ytmp3 / play)
            // ==========================================
            if (m.command === "ytmp3" || m.command === "play") {
                logCustom("INFO", `Mengunduh & Ekstrak MP3 [Kualitas: ${labelKualitas}] via yt-dlp untuk: ${videoUrl}`);
                
                const cmdDownloadAudio = `yt-dlp -x --audio-format mp3 --audio-quality ${audioQualityValue} -o "${fileOutputMp3}" "${videoUrl}"`;

                exec(cmdDownloadAudio, async (errDl) => {
                    try {
                        if (errDl) {
                            await loader.stop("❌"); // Kunci reaksi menjadi silang jika shell exec error
                            throw new Error("Gagal mengunduh berkas audio melalui engine yt-dlp lokal.");
                        }
                        if (!fs.existsSync(fileOutputMp3)) {
                            await loader.stop("❌");
                            throw new Error("Berkas audio tidak ditemukan.");
                        }

                        // Kirim audio murni mpeg (.mp3) ke WhatsApp
                        await sock.sendMessage(
                            m.remoteJid,
                            { 
                                audio: { url: fileOutputMp3 }, 
                                mimetype: 'audio/mpeg', 
                                ptt: false 
                            },
                            { quoted: m.msg }
                        );

                        if (fs.existsSync(fileOutputMp3)) fs.unlinkSync(fileOutputMp3);
                        await loader.stop("✅"); // Sukses total: Hentikan loop jam dan beri reaksi centang hijau

                    } catch (errSend) {
                        logCustom("ERROR", `Gagal memproses audio: ${errSend.message}`);
                        if (fs.existsSync(fileOutputMp3)) fs.unlinkSync(fileOutputMp3);
                        await sendMessageWithQuote(sock, m.remoteJid, m.msg, `❌ Gagal: ${errSend.message}`);
                    }
                });
            }

            // ==========================================
            // 🎛️ JALUR AKSI 3: DOWNLOAD VIDEO (ytmp4)
            // ==========================================
            if (m.command === "ytmp4") {
                logCustom("INFO", `Mengunduh MP4 via yt-dlp untuk: ${videoUrl}`);
                const cmdDownloadVideo = `yt-dlp -f "best[ext=mp4]" -o "${fileOutputMp4}" "${videoUrl}"`;

                exec(cmdDownloadVideo, async (errDlVid) => {
                    try {
                        if (errDlVid) {
                            await loader.stop("❌"); // Kunci reaksi menjadi silang jika shell exec error
                            throw new Error("Gagal mengunduh berkas video melalui engine yt-dlp lokal.");
                        }
                        if (!fs.existsSync(fileOutputMp4)) {
                            await loader.stop("❌");
                            throw new Error("Berkas video tidak ditemukan.");
                        }

                        const captionVideo = `🎥 *YOUTUBE VIDEO DOWNLOADER*\n\n📌 *Target:* ${judulLaguFallback}\n🔗 *Link Video:* ${videoUrl}`;

                        await sock.sendMessage(
                            m.remoteJid,
                            { 
                                video: { url: fileOutputMp4 }, 
                                mimetype: 'video/mp4',
                                caption: captionVideo
                            },
                            { quoted: m.msg }
                        );

                        if (fs.existsSync(fileOutputMp4)) fs.unlinkSync(fileOutputMp4);
                        await loader.stop("✅"); // Sukses total: Hentikan loop jam dan beri reaksi centang hijau

                    } catch (errSendVid) {
                        logCustom("ERROR", `Gagal memproses video: ${errSendVid.message}`);
                        if (fs.existsSync(fileOutputMp4)) fs.unlinkSync(fileOutputMp4);
                        await sendMessageWithQuote(sock, m.remoteJid, m.msg, `❌ Gagal: ${errSendVid.message}`);
                    }
                });
            }
        });

    } catch (errorOuter) {
        logCustom("ERROR", `Eror fatal pada core youtube engine: ${errorOuter.message}`);
        await sendMessageWithQuote(sock, m.remoteJid, m.msg, `❌ Terjadi Kesalahan: ${errorOuter.message}`);
    }
}