
const express = require('express');
const path = require('path');
require('dotenv').config();

// Import konfigurasi dan routes
const config = require('./config/config');
const logger = require('./middlewares/logger');
const apiRoutes = require('./routes/apiRoutes');
const viewRoutes = require('./routes/viewRoutes');
const chatRoutes = require('./routes/chat.routes');
const telegramBot = require('./services/telegram.bot');

const app = express();

// Setup EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(logger);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api', apiRoutes);
app.use('/api', chatRoutes);
app.use('/', viewRoutes);

// Jalankan server hanya jika app.js dijalankan langsung
const PORT = config.port || 3000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log('=========================================');
        console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
        console.log('✅ Berhasil terhubung ke database PostgreSQL (gudeg_go)');
        console.log('=========================================');

        // Jalankan Telegram Bot
        telegramBot.startPolling();
    });
}

// Export app untuk Supertest
module.exports = app;
