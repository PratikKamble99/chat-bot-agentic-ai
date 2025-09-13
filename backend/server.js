import express from "express";
import cors from "cors";
import dotenv from 'dotenv'

import { generateResponse } from "./chatbot.js";

dotenv.config()

const app = express();

app.use(cors({
    allowedHeaders: "*",
    origin: "*"
}));
app.use(express.json({ urlencoded: true }));

const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send("Server is running")
})

app.post('/chat', async(req, res) => {
    const body = req?.body;

    if(!body?.message && !body?.threadId){
        return res.status(400).json({ error: "Missing message or threadId" });
    }

    const {message} = body;

    const response = await generateResponse(message);

    res.json({message:response}).status(200);

})

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
    