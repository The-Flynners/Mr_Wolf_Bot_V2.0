/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * plugins/OWNER/restart.js - High-Performance Auto-Reboot Engine (ESM Murni)
 */

import { logCustom } from "../../lib/logger.js";
import { spawn } from 'child_process';
import path from 'path';

// Sinkronisasi Skema Konfigurasi V2 & Penguncian Otoritas Arsitek Utama 🚀
export const config = {
    command: ["restart"],
    owner: true, // Hanya Anda (Arsitek Utama) yang bisa memicu runtuhnya proses loop ini
    group: false,
    admin: false,
    botAdmin: false
};

/**
 * Main Handler Engine Auto-Reboot Server
 */
export async function handle(sock, m) {
    logCustom("WARN", `Menerima instruksi pembersihan RAM dan REBOOT SYSTEM dari Owner.`);

    try {
        // Kirim sinyal visual penanda ke obrolan WhatsApp
        await sock.sendMessage(m.remoteJid, { 
            text: "🔄 *SYSTEM REBOOTING...*\n\nSedang memicu proses baru di background Arch Linux. Mr. Wolf akan otomatis hidup kembali dalam 3-5 detik tanpa terminal, Bos! 🐺⚡" 
        }, { quoted: m.msg });

        // Kasih jeda 1.5 detik agar WhatsApp sukses menyelesaikan antrean jabat tangan (handshake) transmisi pesan di atas
        setTimeout(() => {
            logCustom("WARN", "Membunuh proses lama dan meluncurkan instans Node baru...");

            // Ambil jalur berkas utama bot secara dinamis (index.js)
            const mainFile = path.resolve(process.argv[1]); 
            
            // Memicu proses node baru secara mandiri terpisah dari proses sekarang
            const child = spawn(process.argv[0], [mainFile], {
                cwd: process.cwd(),
                detached: true, // Biar proses baru gak ikut mati pas proses lama dibunuh oleh kernel Linux
                stdio: 'inherit'
            });

            // Lepaskan anak proses agar berjalan independen di background Arch Linux
            child.unref();

            // Bunuh proses lama dengan kode status sukses 0 (Clean Exit)
            process.exit(0);
        }, 1500);

    } catch (error) {
        logCustom("ERROR", `Gagal memicu auto-reboot kernel internal: ${error.message}`);
        await m.reply(`❌ Gagal merestart engine: ${error.message}`);
    }
}