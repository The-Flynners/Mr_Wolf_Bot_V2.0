/**
 * ⌬ Mr. Wolf — Core System v2 ⌬
 * lib/chatManager.js - Chat History Buffer for Anti-Delete/Edit (ESM Murni)
 */

// Peta memori penyimpan pesan terakhir
const chatBuffer = new Map();

// Batas maksimal pesan yang disimpan per grup chat untuk menghemat RAM 4GB
const MAX_BUFFER_PER_CHAT = 50;

export const chatManager = {
    /**
     * Menyimpan objek pesan terserialisasi 'm' ke dalam buffer lokal
     * @param {Object} m Objek pesan ter-serialize
     */
    push(m) {
        if (!m || !m.remoteJid || !m.id) return;

        if (!chatBuffer.has(m.remoteJid)) {
            chatBuffer.set(m.remoteJid, []);
        }

        const list = chatBuffer.get(m.remoteJid);
        
        // Push pesan baru ke dalam array buffer
        list.push({
            id: m.id,
            sender: m.sender,
            pushName: m.pushName,
            type: m.type,
            fullText: m.fullText,
            content: m.content,
            timestamp: Date.now()
        });

        // FIFO (First In First Out): Hapus pesan tertua jika melewati batas maksimal 🚀
        if (list.length > MAX_BUFFER_PER_CHAT) {
            list.shift();
        }
    },

    /**
     * Mencari pesan spesifik berdasarkan ID pesan WhatsApp
     * @param {string} groupJid 
     * @param {string} msgId 
     * @returns {Object|null}
     */
    find(groupJid, msgId) {
        const list = chatBuffer.get(groupJid);
        if (!list) return null;
        return list.find(msg => msg.id === msgId) || null;
    },

    /**
     * Membersihkan seluruh buffer obrolan di memori (Dipanggil saat maintenance RAM)
     */
    clearAll() {
        chatBuffer.clear();
    }
};

Object.freeze(chatManager);