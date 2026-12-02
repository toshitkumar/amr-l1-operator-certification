import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import './config/db.js';
import authRoutes from './routes/authRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';
import certificateRoutes from './routes/certificateRoutes.js';
import xapiRoutes from './routes/xapiRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

export function createApp() {
  const app = express();

  // Security headers configured to allow responsive iframe embedding in external LMS portals
  app.use(
    helmet({
      contentSecurityPolicy: false,
      frameguard: false,
      crossOriginEmbedderPolicy: false,
    })
  );
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'AMR L1 Operator Certification Platform',
      xapiVersion: '1.0.3',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/course', courseRoutes);
  app.use('/api/assessments', assessmentRoutes);
  app.use('/api/certificates', certificateRoutes);
  app.use('/api/xapi', xapiRoutes);
  app.use('/api/admin', adminRoutes);

  // Serve built frontend in production / unified mode
  if (fs.existsSync(DIST)) {
    app.use(express.static(DIST));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(DIST, 'index.html'));
    });
  }

  return app;
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  const PORT = Number(process.env.PORT || 4100);
  const app = createApp();
  app.listen(PORT, '127.0.0.1', () => {
    console.log(`AMR L1 Operator Certification Platform running at http://127.0.0.1:${PORT}`);
  });
}
