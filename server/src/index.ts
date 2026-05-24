import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import churchRoutes from './routes/churches';
import denominationRoutes from './routes/denominations';
import chatRoutes from './routes/chat';

const app  = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/churches', churchRoutes);
app.use('/api/denominations', denominationRoutes);
app.use('/api/chat', chatRoutes);

app.get('/health', (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
