/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * /plugins/GAMES/petgacha.js - Cleaned Router & Middleware
 */

import { users } from '../../lib/users.js'; 
import { dbQuery } from '../../lib/database.js';
import { ownerJids } from '../../config.js';

// Koleksi Pet Gacha Master Data
export const listPet = [
  // 👑 MYTHIC (Kasta Tertinggi - 0.5% Chance)
  { id: "mrwolf", nama: "🐺 *Mr. Wolf (The Bad Guys)*", rarity: "👑 MYTHIC", efek: "The Leader! Otomatis mengaktifkan semua buff pet common + memberikan kekebalan absolut terhadap segala jenis pengurangan money di bot!" },
  { id: "death", nama: "🐺 *Death / The Wolf (DreamWorks)*", rarity: "👑 MYTHIC", efek: "Siulan maut! Menghapus semua cooldown game bot untukmu selamanya." },
  { id: "tailung", nama: "🐆 *Tai Lung (DreamWorks Kung Fu)*", rarity: "👑 MYTHIC", efek: "Pendekar tangguh! Otomatis mencuri 20% money dari user yang terkena ban/spam." },
  { id: "nick", nama: "🦊 *Nick Wilde (Disney Zootopia)*", rarity: "👑 MYTHIC", efek: "Rubah cerdik! Menggandakan (2x lipat) semua hadiah uang dari workoutgacha." },
  { id: "simba", nama: "🦁 *King Simba (Disney Lion King)*", rarity: "👑 MYTHIC", efek: "Raja Sejati! Otomatis memberikan bonus +1,000 money setiap hari saat online." },

  // ⚪ COMMON (Mudah didapat)
  { id: "cat", nama: "🐈 *Domestic Cat (Kucing Rumah)*", rarity: "⚪ COMMON", efek: "+5% money saat claim harian." },
  { id: "shiba", nama: "🐕 *Shiba Inu (Anjing Domestik)*", rarity: "⚪ COMMON", efek: "+5% limit harian." },
  { id: "hamster", nama: "🐹 *Syrian Hamster (Mencit/Tikus)*", rarity: "⚪ COMMON", efek: "Imut, bonus +10 money tiap main game." },
  { id: "rabbit", nama: "🐇 *Angora Rabbit (Kelinci)*", rarity: "⚪ COMMON", efek: "Lincah, mempercepat cooldown game 5%." },
  { id: "goat", nama: "🐐 *Pygmy Goat (Kambing Kerdil)*", rarity: "⚪ COMMON", efek: "Makan rumput, bonus +15 money." },
  { id: "raccoon", nama: "🦝 *Bandit Raccoon (Rakun)*", rarity: "⚪ COMMON", efek: "Tukang ngorek sampah, kadang nemu bonus limit." },

  // 🔵 RARE (Lumayan sulit)
  { id: "fox", nama: "🦊 *Red Fox (Rubah Merah)*", rarity: "🔵 RARE", efek: "Cerdik, kebal dari pengurangan money akibat zonk." },
  { id: "kangaroo", nama: "🦘 *Red Kangaroo (Kangguru)*", rarity: "🔵 RARE", efek: "Tendangan kuat, menambah max limit sebesar +15." },
  { id: "sloth", nama: "🦥 *Three-Toed Sloth (Kungkang)*", rarity: "🔵 RARE", efek: "Sangat santai, bot otomatis anti-spam khusus untukmu." },
  { id: "beaver", nama: "🦫 *Canadian Beaver (Berang-berang)*", rarity: "🔵 RARE", efek: "Pembangun handal, diskon 10% di toko bot." },
  { id: "zebra", nama: "🦓 *Grant's Zebra (Zebra)*", rarity: "🔵 RARE", efek: "Stamina tinggi, menambah +20 max limit." },
  { id: "deer", nama: "🦌 *Spotted Deer (Rusa Totol)*", rarity: "🔵 RARE", efek: "Pembawa keberuntungan, menaikkan chance gacha jackpot +2%." },

  // 🟣 EPIC (Sangat sulit)
  { id: "lion", nama: "🦁 *African Lion (Singa)*", rarity: "🟣 EPIC", efek: "Raja hutan, gertakannya menambah +100 money setiap jam." },
  { id: "bear", nama: "🐻 *Grizzly Bear (Beruang Grizzly)*", rarity: "🟣 EPIC", efek: "Kekar, memberikan proteksi akun dari pembekuan limit." },
  { id: "gorilla", nama: "🦍 *Mountain Gorilla (Gorila)*", rarity: "🟣 EPIC", efek: "Otak cerdas, memberikan bonus EXP/Level bot 2x lebih cepat." },
  { id: "awolf", nama: "🐺 *Arctic Wolf (Serigala Artika)*", rarity: "🟣 EPIC", efek: "Persona Mr_Wolf! Menggandakan hadiah dari workoutgacha." },
  { id: "rhino", nama: "🦏 *Javan Rhinoceros (Badak Bercula Satu)*", rarity: "🟣 EPIC", efek: "Kulit baja, kebal dari ban fitur grup selama 1 hari." },

  // 👑 LEGENDARY (Super Langka)
  { id: "elephant", nama: "🐘 *African Bush Elephant (Gajah Purba)*", rarity: "👑 LEGENDARY", efek: "Raksasa darat, otomatis menambah +500 money permanen setiap hari!" },
  { id: "whale", nama: "🐳 *Blue Whale (Paus Biru)*", rarity: "👑 LEGENDARY", efek: "Hewan terbesar bumi! Membuat limit harian kamu menjadi UNLIMITED!" },
  { id: "komodo", nama: "🐉 *Komodo Dragon (Komodo)*", rarity: "👑 LEGENDARY", efek: "Bisa beracun, mencuri 5% money dari user lain yang kalah game." }
];

async function handle(sock, messageInfo) {
  console.log("DEBUG: Masuk ke plugins/GAMES/petgacha.js");
  console.log("DEBUG: remoteJid adalah:", messageInfo.remoteJid); // Pastikan ini tidak undefined
  const { remoteJid, message, senderLid, command, args, pushName } = messageInfo;
  console.log("DEBUG: Apakah sock.sendMessage ada?", typeof sock.sendMessage === 'function');
  if (typeof sock.sendMessage !== 'function') {
      console.error("DEBUG FATAL: Objek sock tidak valid!");
      return;
  }

  if (!senderLid) return;

  // 1. LOGIKA CHEAT OWNER
  if (command === 'getmrwolf') {
    const senderNumber = senderLid.replace(/\D/g, '');
    const isOwner = ownerJids.some(o => senderNumber.includes(String(o).replace(/\D/g, '')));
    
    if (!isOwner) return await sock.sendMessage(remoteJid, { text: "❌ Akses Ditolak!" }, { quoted: message });

    const user = await users.ensureUserExists(senderLid, pushName);
    let petLama = user?.pets || '';
    if (petLama.split(',').map(p => p.trim()).includes('mrwolf')) return await sock.sendMessage(remoteJid, { text: "👑 Sudah punya!" }, { quoted: message });

    dbQuery.prepare('UPDATE users SET pets = ? WHERE jid = ?').run(petLama ? `${petLama},mrwolf` : 'mrwolf', senderLid);
    return await sock.sendMessage(remoteJid, { text: "👑 Mr. Wolf berhasil dipanggil!" }, { quoted: message });
  }

  // 2. MENU GACHA (BYPASS TEST)
  if (command === 'petgacha') {
    const testJid = '71520265187339@s.whatsapp.net'; // Ganti dengan JID Anda sendiri
    console.log("DEBUG: Mencoba kirim ke JID pribadi:", testJid);
    
    await sock.sendMessage(testJid, { text: "🐾 Tes pesan dari Mr. Wolf ke nomor pribadi!" })
        .then(() => console.log("DEBUG: Sukses kirim ke pribadi!"))
        .catch((e) => console.error("DEBUG: Gagal kirim ke pribadi!", e));
    return;
  }

  // 3. FITUR MYPETS (Menggunakan for...of agar aman)
  if (command === 'mypets') {
    const user = await users.ensureUserExists(senderLid, pushName);
    const petsUser = user?.pets ? user.pets.split(',') : [];

    if (petsUser.length === 0 || petsUser[0] === "") {
      return await sock.sendMessage(remoteJid, { text: "😢 Kamu belum punya pet." }, { quoted: message });
    }

    let teksMyPets = `📋 *DAFTAR PET KAU* 📋\n\n`;
    for (const petId of petsUser) {
      const dataPet = listPet.find(p => p.id === petId.trim());
      if (dataPet) {
        teksMyPets += `• ${dataPet.nama} (${dataPet.rarity})\n`;
      }
    }
    return await sock.sendMessage(remoteJid, { text: teksMyPets }, { quoted: message });
  }

  // 4. RELEASE PET
  if (command === 'releasepet') {
    const keyword = args.join(' ').toLowerCase().trim();
    if (!keyword) return await sock.sendMessage(remoteJid, { text: "⚠️ Gunakan .releasepet [nama]" }, { quoted: message });

    const user = await users.ensureUserExists(senderLid, pushName);
    let petsUser = user?.pets ? user.pets.split(',').map(p => p.trim()) : [];
    const targetPet = listPet.find(p => p.id.toLowerCase().includes(keyword));

    if (!targetPet || !petsUser.includes(targetPet.id)) return await sock.sendMessage(remoteJid, { text: "❌ Pet tidak ditemukan." }, { quoted: message });

    petsUser.splice(petsUser.indexOf(targetPet.id), 1);
    dbQuery.prepare('UPDATE users SET pets = ?, money = money + 1000 WHERE jid = ?').run(petsUser.join(','), senderLid);
    return await sock.sendMessage(remoteJid, { text: "👋 Pet berhasil dilepas, +1000 money." }, { quoted: message });
  }
}

export const config = {
    command: ['petgacha', 'getmrwolf', 'mypets', 'releasepet'],
    group: true
};

export { handle };