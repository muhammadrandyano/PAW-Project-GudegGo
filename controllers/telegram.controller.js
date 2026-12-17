
const telegramService = require('../services/telegram.service');
const produkModel = require('../models/produkModel');

exports.handleTelegramMessage = async (message) => {
    const chatId = message.chat.id;
    const text = (message.text || '').trim().toLowerCase();

    try {
        if (text === '/start') {
            await telegramService.sendMessage(
                chatId,
                'Halo! Selamat datang di <b>Gudeg Go Admin Bot</b> 🍲\n\n' +
                'Perintah yang tersedia:\n' +
                '/start - Memulai bot\n' +
                '/stok - Melihat stok produk'
            );
        }

        else if (text === '/stok') {
            const produk = await produkModel.getAllProduk();

            let pesan = '<b>📦 DAFTAR STOK GUDEG GO</b>\n\n';

            produk.forEach((item) => {
                pesan += `🍲 ${item.nama}\n`;
                pesan += `Harga: Rp ${Number(item.harga).toLocaleString('id-ID')}\n`;
                pesan += `Stok: ${item.stok} pcs\n\n`;
            });

            await telegramService.sendMessage(chatId, pesan);
        }

        else {
            await telegramService.sendMessage(
                chatId,
                'Perintah tidak dikenali. Gunakan /start atau /stok.'
            );
        }
    } catch (error) {
        console.error('Telegram Controller Error:', error.message);
    }
};
