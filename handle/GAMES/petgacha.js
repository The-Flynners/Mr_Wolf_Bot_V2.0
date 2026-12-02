/**
 * ⌬ handle/GAMES/petgacha.js - GAME GATEKEEPER ⌬
 */
import { listPet } from '../../plugins/GAMES/petgacha.js'; 
import { users } from '../../lib/users.js'; 
import { dbQuery } from '../../lib/database.js'; 
import { startLoading } from '../../lib/utils.js';

export async function handle(sock, m) {
    if (!global.petGachaSession) global.petGachaSession = new Map();
    
    // 1. Abaikan perintah yang bukan angka jika sesi tidak aktif
    if (!m.isGroup || !global.petGachaSession.has(m.remoteJid)) return false;

    const chat = m.fullText?.trim() || "";
    
    // 2. Hanya proses jika input adalah angka 1-10
    if (/^\d+$/.test(chat)) {
        const pilihanInput = parseInt(chat);
        if (pilihanInput < 1 || pilihanInput > 10) return false;

        global.petGachaSession.delete(m.remoteJid);
        const biaya = 25000;
        const user = await users.ensureUserExists(m.sender, m.pushName);

        if (user.money < biaya) {
            await m.reply(`❌ Saldo tidak cukup! Butuh 💰${biaya.toLocaleString()}`);
            return true; 
        }

        const loader = await startLoading(sock, m);
        const dadu = Math.random() * 100;
        const petDidapat = pilihPet(dadu);

        try {
            const commit = dbQuery.transaction((jid, cost, id) => {
                const current = dbQuery.get('SELECT pets FROM users WHERE jid = ?', [jid]);
                const newPets = current.pets ? `${current.pets},${id}` : id;
                dbQuery.run('UPDATE users SET money = money - ?, pets = ? WHERE jid = ?', [cost, newPets, jid]);
            });
            commit(m.sender, biaya, petDidapat.id);
            await loader.stop("🐣");
            await m.reply(`🎉 *MENETAS!*\n\n🐾 ${petDidapat.nama}\n💎 ${petDidapat.rarity}`);
        } catch (e) {
            await loader.stop("❌");
            await m.reply("⚠️ Gagal menyimpan data gacha.");
        }
        return true; 
    }
    
    return false; // Perintah lain (seperti .mypets) akan diproses oleh sistem plugin
}

function pilihPet(dadu) {
    if (dadu <= 0.5) return listPet.find(p => p.rarity.includes("MYTHIC"));
    if (dadu <= 15) return listPet.find(p => p.rarity.includes("EPIC"));
    if (dadu <= 40) return listPet.find(p => p.rarity.includes("RARE"));
    return listPet.find(p => p.rarity.includes("COMMON"));
}