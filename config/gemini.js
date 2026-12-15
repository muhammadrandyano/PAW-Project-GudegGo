const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Menggunakan model gemini-3.5-flash-lite
const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });

module.exports = model;