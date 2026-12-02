/**
 * ⌬ Mr. Wolf — Direct Media Interceptor ⌬
 * plugins/OWNER/setmedia.js
 */

import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';

export const config = {
    command: ["setmedia"],
    owner: true,
    group: false
};

export async function handle(sock, m) {
    // Deteksi media: apakah ada di pesan ini ATAU pesan yang di-reply?
    const isMedia = /video|audio/.test(m.type) || (m.msg.messageContextInfo?.quotedMessage && /video|audio/.test(m.msg.messageContextInfo.quotedMessage));
    
    if (!isMedia) {
        return m.reply("❌ Kirim video/audio dengan caption *.setmedia* untuk memperbarui aset menu.");
    }

    await m.reply("⏳ *ENGINE LOCK:* Memproses aset media baru...");

    try {
        const media = await m.download();
        const tempFile = path.join(process.cwd(), 'temp_input_media');
        fs.writeFileSync(tempFile, media);

        const targetVideo = path.join(process.cwd(), 'database', 'assets', 'allmenu.mp4');
        const targetAudio = path.join(process.cwd(), 'database', 'audio', 'sound.opus');

        // Command FFmpeg untuk konversi ganda efisien
        const cmd = `ffmpeg -y -i "${tempFile}" \
        -map 0:v -c:v libx264 -preset ultrafast -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" "${targetVideo}" \
        -map 0:a -c:a libopus -b:a 64k "${targetAudio}"`;

        exec(cmd, (err) => {
            if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
            
            if (err) {
                return m.reply(`❌ *KERNEL ERROR:* ${err.message}`);
            }
            
            m.reply("✅ *SUCCESS:* Aset Menu & Audio telah diperbarui ke Sistem.");
        });
    } catch (e) {
        m.reply(`❌ *DOWNLOAD FAILED:* ${e.message}`);
    }
}