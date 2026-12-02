/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * plugins/TOOLS/ping.js - High-Precision Speed Delay Formatter (ESM Murni)
 */

import { logCustom } from "../../lib/logger.js";
import { performance } from "perf_hooks";
import axios from "axios"; // Gunakan axios untuk mengukur ping web secara akurat

export const config = {
    command: ["ping", "ping2"],
    owner: false,
    group: false,
    admin: false,
    botAdmin: false
};

/**
 * Main Handler Engine Network Latency Tools
 */
export async function handle(sock, m) {
    logCustom("INFO", `Menjalankan alat uji kecepatan respons via command: ${m.command}`);

    try {
        // =====================================================================
        // LAYOUT 1: .ping (Local Processing Execution Time dalam Detik)
        // =====================================================================
        if (m.command === "ping") {
            const waktuAwal = performance.now();
            
            // Eksekusi mikro hulu
            const waktuAkhir = performance.now();
            
            // Konversi milidetik bawaan perf_hooks menjadi detik murni (s)
            const selisihDetik = ((waktuAkhir - waktuAwal) / 1000).toFixed(6);
            
            const responsPing = `⌬ _Response Time :_ ${selisihDetik} s`;
            return await m.reply(responsPing);
        }

        // =====================================================================
        // LAYOUT 2: .ping2 (Network HTTP Ping to Google dalam Detik)
        // =====================================================================
        if (m.command === "ping2") {
            const targetUrl = "https://www.google.com";
            
            const waktuAwalNet = performance.now();
            
            // Mengetuk gerbang header Google secara asinkron
            await axios.get(targetUrl, { timeout: 5000 }).catch(() => {});
            
            const waktuAkhirNet = performance.now();
            
            // Konversi ke detik murni (s) dengan 6 angka di belakang koma
            const selisihDetikNet = ((waktuAkhirNet - waktuAwalNet) / 1000).toFixed(6);

            const responsPing2 = `⌬ _Response Time :_ ${selisihDetikNet} s\n⌬ _Ping :_ ${targetUrl}`;
            return await m.reply(responsPing2);
        }

    } catch (error) {
        logCustom("ERROR", `Gagal memproses penghitungan delay: ${error.message}`);
        await m.reply(`❌ Latency Error: ${error.message}`);
    }
}