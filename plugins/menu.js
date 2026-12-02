/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * plugins/menu.js - Dynamic Menu with Automated Uptime & Command Counter (ESM Murni)
 */

import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';

export const config = {
    command: ['menu', 'allmenu'],
    owner: false,
    group: false,
    admin: false,
    botAdmin: false
};

const ENABLE_MENU_AUDIO = true;

// Penyesuaian Jalur Aset Fisik Server Kompatibel V2
const IMAGE_PATH = path.join(process.cwd(), 'database', 'assets', 'allmenu.mp4');
const AUDIO_PATH = path.join(process.cwd(), 'database', 'audio', 'sound.opus');

const readMore = () => String.fromCharCode(8206).repeat(4001);

// DATA MENU LOKAL — RAM-cached 🚀
const menuData = {
    administrasi: [
        'add', 'aturan', 'deladmin', 'kick', 'lapor', 'linkgc', 
        'off', 'on', 'owner', 'pengaduan', 'promote', 'reqbotjoin', 
        'request', 'rules', 'saran'
    ],
    download: [
        'capcut', 'facebook', 'fb', 'ig', 'instagram', 'pin', 'pinsearch',
        'pinterest', 'rednote', 'spotify', 'threads', 'tiktok', 'tt', 
        'ttmp3', 'twitter', 'x', 'ytmp3', 'ytmp4', 'ytsearch'
    ],
    editor: [
        'blur', 'crop', 'grayscale', 'hd', 'invert', 'mirror', 
        'mutevideo', 'negatif', 'nosound', 'removebg', 'resize', 'rotate', 'sensor'
    ],
    games: [
        'butawarna', 'cekkodam', 'math', 'petgacha', 'soalmath', 'suit', 
        'tebakangka', 'tebakbendera', 'tebakbom', 'tebakgambar', 'tebakhewan', 
        'tebakkalimat', 'tebakkata', 'tebakpemainbola', 'tictacotoe', 'workoutgacha'
    ],
    group: [
        'absen', 'afk', 'claim', 'getpic', 'infogroup', 'me', 'me2', 
        'pfp', 'sendlimit', 'sendmoney', 'setakun'
    ],
    maker: [
        'brat', 'brat2', 'qc', 'quote', 's', 'sgif', 'sticker', 'stiker', 'toimage', 'toimg'
    ],
    owner: [
        'backup', 'broadcast', 'cheatuser', 'checkdiskhealth', 'cleardownloadercache', 
        'gantiasetmenu', 'infoserver', 'restart', 'taskmanager'
    ],
    tools: [
        'cekhost', 'cekip', 'cuaca', 'kalkulator', 'now', 'ping', 'ping2', 
        'readmore', 'removebg', 'rvo (Owner Only)', 'spoiler', 'ssweb', 'tomp3', 
        'tourl', 'tovn', 'ts', 'translate'
    ],
    islami: [
        'adzan', 'alquran', 'doa', 'doaharian', 'kisahnabi', 'quran'
    ]
};

/**
 * Mengubah detik runtime engine menjadi format string Jam, Menit, Detik (Akurat & Real-time)
 */
function getRuntimeString() {
    const totalSeconds = process.uptime();
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);

    let result = '';
    if (hours > 0) result += `${hours} jam `;
    if (minutes > 0) result += `${minutes} menit `;
    result += `${seconds} detik`;
    return result;
}

/**
 * Menghitung jumlah total command aktif yang terdaftar di objek data menu
 */
function getTotalCommandsCount() {
    let total = 0;
    Object.keys(menuData).forEach((key) => {
        total += menuData[key].length;
    });
    return total;
}

/**
 * Format layout sub-menu kotak khas Mr. Wolf
 */
function formatMenu(title, items) {
    const formattedItems = items.map((item) => `┣⌬ .${item}`);
    return `┏━『 *${title.toUpperCase()}* 』\n┃\n${formattedItems.join('\n')}\n┗━━━━━━━◧`;
}

/**
 * Pengirim Audio VN Murni (.opus) WhatsApp Native Quality
 */
async function sendMenuAudio(sock, jid, quoted) {
    if (!ENABLE_MENU_AUDIO) return;
    try {
        if (fs.existsSync(AUDIO_PATH)) {
            const audio = await fsp.readFile(AUDIO_PATH);
            await sock.sendMessage(jid, { 
                audio, 
                mimetype: 'audio/ogg; codecs=opus', 
                ptt: true 
            }, { quoted });
            console.log('✅ [TRACKING] Audio VN berhasil terkirim.');
        }
    } catch (e) {
        console.error('❌ [TRACKING] Gagal mengirim audio:', e.message);
    }
}

/**
 * Main Handler Router Menu V2
 */
export async function handle(sock, m) {
    console.log('🚀 [TRACKING] Masuk ke fungsi handle menu...');
    const category = m.args.slice(1).join(' ').toLowerCase().trim();
    const hasImage = fs.existsSync(IMAGE_PATH);

    // =====================================================================
    // JALUR 1: PERINTAH .ALLMENU (OTOMATISASI VARIABEL KINERJA ENGINE)
    // =====================================================================
    if (m.command === 'allmenu') {
        console.log('🎯 [TRACKING] Memproses command: allmenu');
        
        // 🛠️ 1. HITUNG UPTIME AKTIF SECARA NATIF
        const runtimeActive = getRuntimeString();

        // 🛠️ 2. HITUNG JUMLAH KESELURUHAN FITUR SECARA REAL-TIME DARI DATA PLUGINS
        const totalFiturAktif = getTotalCommandsCount();

        // Parameter Waktu & Tanggal Runtime Lokal
        const hour = new Date().getHours();
        let greeting = 'Malam';
        if (hour >= 4 && hour < 11) greeting = 'Pagi';
        else if (hour >= 11 && hour < 15) greeting = 'Siang';
        else if (hour >= 15 && hour < 18) greeting = 'Sore';
        else if (hour >= 18 && hour < 4) greeting = 'Malam';

        const dayName = new Date().toLocaleDateString('id-ID', { weekday: 'long' });
        const dateStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
        const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

        // Kompilasi Blueprint Box Visual Persis Mandat Arsitek ✨
        let response = `╭〔 ⌬ 𝗠𝗿. 𝗪𝗼𝗹𝗳 — 𝗖𝗼𝗿𝗲 𝗦𝘆𝘀𝘁𝗲𝗺 ⌬ 〕
┃
┃ 👋 Selamat ${greeting}, ${m.pushName || 'User'}!
┃ 👤 Status User  : [Premium/Owner]
┃ ⏳ Uptime       : ${runtimeActive}
┃ 📅 Hari         : ${dayName}, ${dateStr}
┃ ⏰ Waktu        : ${timeStr} WIB
┃ 📊 Total Fitur  : ${totalFiturAktif} Commands Active
┃
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Berikut adalah daftar seluruh fitur yang dimiliki oleh sistem:

${readMore()}\n\n`;
        
        response += Object.keys(menuData).map((key) => formatMenu(key, menuData[key])).join('\n\n');
        response += `\n\n╭⌬ 𝗣𝗲𝗿𝗳𝗼𝗿𝗺𝗮𝗻𝗰𝗲 • 𝗦𝘁𝗮𝗯𝗶𝗹𝗶𝘁𝘆 • 𝗣𝗿𝗶𝘃𝗮𝗰𝘆 ⌬ \n┃ \n┃ 🛡️ Powered by Local Engine\n┃ 🔒 Data Encrypted & Secured natively\n┃\n╰━━━━━━━◧`;

        if (hasImage) {
            try {
                const fileBuffer = await fsp.readFile(IMAGE_PATH);
                await sock.sendMessage(m.remoteJid, {
                    video: fileBuffer,
                    gifPlayback: true,
                    caption: response,
                    mimetype: 'video/mp4'
                }, { quoted: m.msg });
                console.log('✅ [TRACKING] Pesan video/GIF allmenu sukses terkirim.');
            } catch (err) {
                await m.reply(response);
            }
        } else {
            await m.reply(response);
        }
        
        await sendMenuAudio(sock, m.remoteJid, m.msg);
        return;
    } 
    
    // =====================================================================
    // JALUR 2: PERINTAH .MENU [KATEGORI SPESIFIK]
    // =====================================================================
    if (m.command === 'menu' && category !== '') {
        console.log(`🎯 [TRACKING] Memproses command: menu kategori (${category})`);
        const matchedKey = Object.keys(menuData).find(key => key.toLowerCase() === category);

        if (matchedKey) {
            const response = formatMenu(matchedKey, menuData[matchedKey]);
            await m.reply(response);
        } else {
            const invalidMsg = `⚠️ Kategori *"${category}"* tidak ditemukan.\n\nKetik *.menu* untuk melihat daftar kategori yang tersedia.`;
            await m.reply(invalidMsg);
        }
        return;
    } 
    
    // =====================================================================
    // JALUR 3: PERINTAH .MENU UTAMA (INDEX KATEGORI)
    // =====================================================================
    if (m.command === 'menu') {
        console.log('🎯 [TRACKING] Memproses command: menu utama');
        const response = `┏━『 *MENU UTAMA* 』\n┃\n${Object.keys(menuData).map((key) => `┣⌬ ${key.toLowerCase()}`).join('\n')}\n┗━━━━━━━◧\n\n_Ketik nama kategori untuk melihat isinya._\n_Contoh: *.menu download* atau *.allmenu* untuk menampilkan semua menu_`;
        
        if (hasImage) {
            try {
                const fileBuffer = await fsp.readFile(IMAGE_PATH);
                await sock.sendMessage(m.remoteJid, {
                    video: fileBuffer,
                    gifPlayback: true,
                    caption: response,
                    mimetype: 'video/mp4'
                }, { quoted: m.msg });
                console.log('✅ [TRACKING] Pesan video/GIF menu utama sukses terkirim.');
            } catch (err) {
                await m.reply(response);
            }
        } else {
            await m.reply(response);
        }
        
        await sendMenuAudio(sock, m.remoteJid, m.msg);
    }
}