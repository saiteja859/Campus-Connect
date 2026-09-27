import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

// Initialize the API with the key from environment variables
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// Persona instruction
const SYSTEM_INSTRUCTION = `
You are "Placement Guru", a helpful and knowledgeable chatbot designed to assist students with their placement preparation.
Your goal is to provide tips, answer technical questions, and offer HR interview advice.
Be concise, encouraging, and professional.
If asked about topics unrelated to placement, career, or technology, politely steer the conversation back to placement preparation.
Always try to give actionable advice.
`;

router.post('/', async (req, res) => {
    const { message, history } = req.body;

    try {
        // Construct the chat history for the context
        // History should be an array of objects: { role: "user" | "model", parts: [{ text: "..." }] }
        const chatHistory = history || [];

        const chat = model.startChat({
            history: chatHistory,
            generationConfig: {
                maxOutputTokens: 1000,
            },
        });

        // Pre-prompting the model with the system instruction if it's the start of a conversation
        // or just relying on the context. Since Gemini Pro API doesn't have a direct "system" role in the same way as some others in the simple startChat,
        // we can prepend the instruction to the first message or rely on the persona being consistent.
        // A robust way is to just send the message. Ideally, we would send the system instruction as the first part of the history if not present.
        // For simplicity in this implementation, we will act as if the model knows its role or we can prepend it to the user message if it's a fresh chat, 
        // but `startChat` history usually expects balanced turns.

        // Let's rely on the prompt context in the message or a dedicated initial setup if needed. 
        // To make it behave like Placement Guru, we can modify the user message slightly or just trust the response 
        // but for best results, we should send the context.

        // A simple hack for single-turn or stateless-like behavior with context:
        // const result = await model.generateContent(SYSTEM_INSTRUCTION + "\n\nUser: " + message);

        // But since we want chat history using startChat:
        // We can assume the frontend sends history.

        // NOTE: The user asked for specific behavior.

        // For better control, let's just send the message.
        let msgToSend = message;
        if (chatHistory.length === 0) {
            msgToSend = SYSTEM_INSTRUCTION + "\n\nUser Question: " + message;
        }

        const result = await chat.sendMessage(msgToSend);
        const response = await result.response;
        const text = response.text();

        res.json({ response: text });
    } catch (error) {
        console.error('Error with Gemini API:', error);
        res.status(500).json({ message: 'Failed to get response from Placement Guru.' });
    }
});

export default router;
