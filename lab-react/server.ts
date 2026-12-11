import express from 'express';
import path from 'node:path';
import { INITIAL_VESSELS, DEFAULT_SITE_SETTINGS } from './src/lib/catalog.ts';
// Isolated, read-only design laboratory. Never deploy to a public host.
const app=express(); app.disable('x-powered-by');
app.use((_req,res,next)=>{res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','no-store');next();});
app.get('/api/health',(_req,res)=>res.json({ok:true,mode:'design-lab-read-only'}));
app.get('/api/state',(_req,res)=>res.json({vessels:INITIAL_VESSELS,settings:DEFAULT_SITE_SETTINGS,bookings:[]}));
app.use('/api',(_req,res)=>res.status(403).json({error:'Laboratorio aislado: reservas, datos de clientes, modificaciones e IA externa deshabilitados.'}));
async function main(){if(process.env.NODE_ENV==='production'){throw new Error('Public deployment of design lab is disabled. Use root production candidate builds.');}const {createServer}=await import('vite');const vite=await createServer({server:{middlewareMode:true},appType:'spa'});app.use(vite.middlewares);app.listen(3000,'127.0.0.1',()=>console.log('Read-only lab: http://127.0.0.1:3000'));}main().catch(e=>{console.error(e.message);process.exit(1);});
