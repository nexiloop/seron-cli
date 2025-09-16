import express from 'express';
import cors from 'cors';
import { AIService } from './services/ai-service.js';
import { ChatMessage } from './services/ai-models.js';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Seron AI Server is running!');
});

app.post('/api/chat', async (req, res) => {
  const { messages, model, apiKey } = req.body;

  if (!messages || !model) {
    return res.status(400).json({ error: 'messages and model are required' });
  }

  try {
    // TODO: Use the apiKey from the request to initialize the AI service
    const aiService = new AIService();

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const stream = aiService.chatStreamWithProgress(messages, model, process.cwd());

    for await (const chunk of stream) {
      res.write(`data: ${JSON.stringify(chunk)}\n\n`);
    }

    res.end();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'An error occurred while processing your request.' });
  }
});

export function startServer() {
  app.listen(port, () => {
    console.log(`Server is listening on port ${port}`);
  });
}

startServer();
