/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * lib/users.js - User Logic Management (ESM Murni)
 */

import { dbQuery } from './database.js';
import { economySettings, ownerJids } from '../config.js';

export const users = {
    async ensureUserExists(jid, name = 'Wolf User') {
        let user = dbQuery.get('SELECT * FROM users WHERE jid = ?', [jid]);
        if (!user) {
            dbQuery.run(
                `INSERT INTO users (jid, name, money, limit_count, pets, personal) VALUES (?, ?, ?, ?, ?, ?)`,
                [jid, name, economySettings.startingMoney, economySettings.startingLimit, '', 'User']
            );
            return dbQuery.get('SELECT * FROM users WHERE jid = ?', [jid]);
        }
        return user;
    },

    async updatePersonal(jid, personalTitle) {
        dbQuery.run('UPDATE users SET personal = ? WHERE jid = ?', [personalTitle, jid]);
    },

    async addXp(jid, expGain) {
        const user = await this.ensureUserExists(jid);
        const newXp = user.xp + expGain;
        const xpNeeded = user.level * 100;
        if (newXp >= xpNeeded) {
            dbQuery.run('UPDATE users SET level = level + 1, xp = xp + ? - ?, money = money + ((level + 1) * 500) WHERE jid = ?', [expGain, xpNeeded, jid]);
        } else {
            dbQuery.run('UPDATE users SET xp = xp + ? WHERE jid = ?', [expGain, jid]);
        }
    },

    modifyMoney: (jid, amount) => dbQuery.run('UPDATE users SET money = money + ? WHERE jid = ?', [amount, jid]),
    consumeLimit: (jid, amount = 1) => dbQuery.run('UPDATE users SET limit_count = limit_count - ? WHERE jid = ?', [amount, jid]).changes > 0
};

export const listOwner = () => ownerJids;
Object.freeze(users);