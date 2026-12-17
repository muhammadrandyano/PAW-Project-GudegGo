
const axios = require('axios');
require('dotenv').config();

const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
    throw new Error('TELEGRAM_BOT_TOKEN belum diatur di file .env');
}

const TELEGRAM_API = `https://api.telegram.org/bot${token}`;

exports.sendMessage = async (chatId, message) => {
    try {
        const response = await axios.post(
            `${TELEGRAM_API}/sendMessage`,
            {
                chat_id: chatId,
                text: message,
                parse_mode: 'HTML'
            },
            { timeout: 10000 }
        );

        return response.data;
    } catch (error) {
        console.error(
            'Telegram Error:',
            error.response?.data || error.message
        );
        throw error;
    }
};

exports.getUpdates = async (offset) => {
    const response = await axios.get(
        `${TELEGRAM_API}/getUpdates`,
        {
            params: {
                offset,
                timeout: 30
            },
            timeout: 35000
        }
    );

    return response.data.result;
};
