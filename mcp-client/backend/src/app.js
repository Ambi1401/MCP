import express from 'express';
import aiRoutes from './routes/ai.routes.js';
export const app=express(); app.use(express.json({limit:'20kb'})); app.get('/api/health',(_req,res)=>res.json({ok:true})); app.use('/api',aiRoutes);
