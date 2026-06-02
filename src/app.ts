import express from 'express';
import cors from 'cors';
import './controller/connection';
import cookie from 'cookie-parser';
import authRoutes from './Routes/auth-routes';
import statusRoutes from './Routes/status-route';
import bodyParser from 'body-parser';
import chatRoutes from './Routes/chat-route';

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookie());
app.use(bodyParser.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/status', statusRoutes);

export default app;