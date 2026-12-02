/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * lib/group.js - Group Security & Settings Logic (ESM Murni)
 */

import { dbQuery } from './database.js';
import { ownerJids } from '../config.js';

export const group = {
    /**
     * Memastikan grup terdaftar dalam konfigurasi lokal database
     * @param {string} jid 
     * @returns {Object} Data grup saat ini
     */
    async ensureGroupExists(jid) {
        const room = dbQuery.get('SELECT * FROM groups WHERE jid = ?', [jid]);
        if (!room) {
            dbQuery.run(
                `INSERT INTO groups (jid, antilink, antibadword, antispam, welcome, mute, sewa_expired) 
                 VALUES (?, 0, 0, 0, 0, 0, 0)`,
                [jid]
            );
            return dbQuery.get('SELECT * FROM groups WHERE jid = ?', [jid]);
        }
        return room;
    },

    /**
     * Mendapatkan daftar partisipan grup dengan deteksi Role (Owner/Admin/Member)
     * @param {import('@whiskeysockets/baileys').WASocket} sock 
     * @param {string} jid 
     */
    async getParticipantsWithRole(sock, jid) {
        const metadata = await sock.groupMetadata(jid);
        return metadata.participants.map(p => ({
            ...p,
            isOwner: ownerJid.includes(p.id.split('@')[0]),
            role: p.admin === 'superadmin' ? 'Creator' : (p.admin === 'admin' ? 'Admin' : 'Member')
        }));
    },

    /**
     * Mengubah status toggle fitur keamanan grup (Generic Updater)
     * @param {string} jid 
     * @param {string} field Nama kolom (antilink, antibadword, welcome, dll)
     * @param {number} status 1 untuk aktif, 0 untuk non-aktif
     */
    async toggleFeature(jid, field, status) {
        const allowedFields = ['antilink', 'antibadword', 'antispam', 'welcome', 'mute'];
        if (!allowedFields.includes(field)) throw new Error(`Ilegal field manipulation detected: ${field} 😹`);
        
        await this.ensureGroupExists(jid);
        dbQuery.run(`UPDATE groups SET ${field} = ? WHERE jid = ?`, [status, jid]);
    },

    /**
     * Memperbarui timestamp masa aktif sewa bot di dalam grup
     * @param {string} jid 
     * @param {number} durationMs Durasi tambahan dalam milidetik
     */
    async addSewa(jid, durationMs) {
        const room = await this.ensureGroupExists(jid);
        const now = Date.now();
        const baseTime = room.sewa_expired > now ? room.sewa_expired : now;
        const newExpiry = baseTime + durationMs;

        dbQuery.run('UPDATE groups SET sewa_expired = ? WHERE jid = ?', [newExpiry, jid]);
        return newExpiry;
    }
};

Object.freeze(group);