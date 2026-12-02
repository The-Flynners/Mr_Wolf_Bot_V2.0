/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * database/game_sessions.js - In-Memory Game Session Store (ESM Murni)
 */

export const gameSessions = new Map();

export const sessionManager = {
    // Alias .set agar kompatibel dengan semua plugin game Anda
    set(groupJid, sessionData) {
        this.create(groupJid, sessionData);
    },

    create(groupJid, sessionData) {
        const existing = gameSessions.get(groupJid);
        if (existing && existing.timeoutId) {
            clearTimeout(existing.timeoutId);
        }
        gameSessions.set(groupJid, sessionData);
    },

    get(groupJid) {
        return gameSessions.get(groupJid);
    },

    delete(groupJid) {
        const existing = gameSessions.get(groupJid);
        if (existing && existing.timeoutId) {
            clearTimeout(existing.timeoutId);
        }
        return gameSessions.delete(groupJid);
    },

    has(groupJid) {
        return gameSessions.has(groupJid);
    }
};

// Kita tidak menggunakan Object.freeze(sessionManager) di sini 
// agar kita bisa menambahkan alias dengan aman.