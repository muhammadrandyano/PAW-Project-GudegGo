import { describe, it, expect, vi, beforeEach } from 'vitest';

const geminiService = require('../../../services/gemini.service');
const controller = require('../../../controllers/chat.controller');

// Mock fungsi service yang dipakai controller
vi.spyOn(geminiService, 'generateResponse');

describe('Unit Testing Chat Controller', () => {
  let req;
  let res;

  beforeEach(() => {
    vi.resetAllMocks();

    req = {
      body: {
        message: 'Apa produk yang tersedia?'
      }
    };

    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn()
    };
  });

  it('handleChat mengembalikan response 200 jika berhasil', async () => {
    geminiService.generateResponse.mockResolvedValue(
      'Gudeg Original tersedia.'
    );

    await controller.handleChat(req, res);

    expect(geminiService.generateResponse)
      .toHaveBeenCalledWith('Apa produk yang tersedia?');

    expect(res.status).toHaveBeenCalledWith(200);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: {
        reply: 'Gudeg Original tersedia.'
      }
    });
  });

  it('handleChat mengembalikan response 500 jika service error', async () => {
    geminiService.generateResponse.mockRejectedValue(
      new Error('Gemini API gagal')
    );

    await controller.handleChat(req, res);

    expect(res.status).toHaveBeenCalledWith(500);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Maaf, layanan AI sedang sibuk atau tidak tersedia. Silakan coba beberapa saat lagi.'
    });
  });
});