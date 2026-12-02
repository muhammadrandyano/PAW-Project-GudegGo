import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
    afterEach
} from 'vitest';

const produkModel = require('../../../models/produkModel');
const geminiModel = require('../../../config/gemini');

const { generateResponse } = require('../../../services/gemini.service');

const sendMessageMock = vi.fn();

describe('Unit Testing Gemini Service', () => {
    beforeEach(() => {
        vi.spyOn(produkModel, 'getAllProduk').mockResolvedValue([
            {
                nama: 'Gudeg Original',
                harga: 25000,
                stok: 10
            }
        ]);

        vi.spyOn(geminiModel, 'startChat').mockReturnValue({
            sendMessage: sendMessageMock
        });

        sendMessageMock.mockResolvedValue({
            response: {
                text: () => 'Gudeg Original tersedia.'
            }
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('mengembalikan jawaban dari Gemini', async () => {
        const result = await generateResponse(
            'Apa produk yang tersedia?'
        );

        expect(result).toBe('Gudeg Original tersedia.');
        expect(sendMessageMock).toHaveBeenCalledWith(
            'Apa produk yang tersedia?'
        );
    });

    it('memasukkan data produk ke context', async () => {
        await generateResponse('Apa produk yang tersedia?');

        const chatConfig = geminiModel.startChat.mock.calls[0][0];

        const systemInstruction =
            chatConfig.history[0].parts[0].text;

        expect(systemInstruction).toContain('Gudeg Original');
        expect(systemInstruction).toContain('25000');
        expect(systemInstruction).toContain('10');
    });

    it('gagal jika database error', async () => {
        produkModel.getAllProduk.mockRejectedValue(
            new Error('Database gagal')
        );

        await expect(
            generateResponse('Apa produk yang tersedia?')
        ).rejects.toThrow('Database gagal');

        expect(geminiModel.startChat).not.toHaveBeenCalled();
    });
});