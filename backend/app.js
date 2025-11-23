// src/app.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import sessionRouter from './routers/sessionRouter.js';
import analyticsRouter from './routers/analyticsRouter.js';
import roomStateRoutes from "./routers/roomRoutes.js"
import errorHandler from "./middleware/errormiddleware.js";
import authRoutes from "./routers/authRoutes.js";
dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use('/api/sessions', sessionRouter);
app.use('/api/analytics', analyticsRouter);
app.use("/api", roomStateRoutes);

app.get('/', (req, res) => {
  res.send('Backend Server Running');
});
app.use(errorHandler);
export default app;
