import { timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';
const matches = (provided, expected) => { const a = Buffer.from(provided); const b = Buffer.from(expected); return a.length === b.length && timingSafeEqual(a,b); };
export function requireApiKey(req,res,next) { const key = req.get('x-api-key') ?? ''; if (matches(key,env.ADMIN_API_KEY)) req.auth={role:'admin'}; else if (matches(key,env.USER_API_KEY)) req.auth={role:'user'}; else return res.status(401).json({error:'Invalid API key'}); next(); }
