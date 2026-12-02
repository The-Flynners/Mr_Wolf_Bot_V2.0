/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * plugins/GROUP/claim.js - Daily Reward System
 */

import { users } from '../../lib/users.js';
import { dbQuery } from '../../lib/database.js'; // Kita butuh akses langsung untuk update timestamp

export const config = {
    command: ['claim'],
    group: true
};

export async function handle(sock, m) {
    const user = await users.ensureUserExists(m.sender, m.pushName);
    const now = Date.now();
    const cooldown = 7200000;

    // Cek cooldown
    if (user.last_claim && (now - user.last_claim) < cooldown) {
        const remaining = cooldown - (now - user.last_claim);
        const hours = Math.floor(remaining / 3600000);
        const minutes = Math.floor((remaining % 3600000) / 60000);
        return m.reply(`⏳ *Cooldown!* Kamu sudah klaim baru-baru ini.\nSilakan tunggu *${hours} jam ${minutes} menit* lagi.`);
    }

    // Deteksi Waktu Rahasia (23:30 - 23:59 WIB)
    const waktuLokal = new Date(now).toLocaleString("en-US", { timeZone: "Asia/Jakarta" });
    const objekWaktu = new Date(waktuLokal);
    const jam = objekWaktu.getHours();
    const menit = objekWaktu.getMinutes();

    let moneyAdd = 0;
    let limitAdd = 0;

    if (jam === 22 && menit >= 30 && menit <= 59) {
        moneyAdd = 1000000000; // 1 Miliar money
        limitAdd = 50;         // 50 limit
    } else {
        // Logic Claim Normal Bawaan Anda (dengan penyesuaian acak)
        moneyAdd = Math.floor(Math.random() * 5000) + 1000; // 1000 - 6000 money
        limitAdd = Math.floor(Math.random() * 10) + 5;      // 5 - 15 limit
    }

    // Update Database
    dbQuery.run(
        'UPDATE users SET money = money + ?, limit_count = limit_count + ?, last_claim = ? WHERE jid = ?',
        [moneyAdd, limitAdd, now, m.sender]
    );

    // Respon teks dibikin biasa dan simpel tanpa pengumuman heboh
    return m.reply(`_Kamu dapat *${moneyAdd.toLocaleString('id-ID')}* money dan *${limitAdd}* limit!_`);
}
