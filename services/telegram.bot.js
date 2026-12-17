
const telegramService = require('./telegram.service');
const telegramController = require('../controllers/telegram.controller');

const allowedChatId = process.env.TELEGRAM_CHAT_ID;

exports.startPolling = async () => {
    if (!allowedChatId) {
        console.error('TELEGRAM_CHAT_ID belum diatur. Bot tidak dijalankan.');
        return;
    }

    console.log('🤖 Telegram Bot mulai berjalan...');

    let offset = 0;

    while (true) {
        try {
            const updates = await telegramService.getUpdates(offset);

            for (const update of updates) {
                offset = update.update_id + 1;

                if (!update.message) continue;

                const chatId = String(update.message.chat.id);

                if (chatId !== String(allowedChatId)) {
                    console.log('Pesan dari chat yang tidak diizinkan diabaikan.');
                    continue;
                }

                await telegramController.handleTelegramMessage(
                    update.message
                );
            }
        } catch (error) {
            console.error('Polling Telegram Error:', error.message);

            await new Promise(resolve => setTimeout(resolve, 3000));
        }
    }
};
