import 'dotenv/config';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import type { OperatingSystem } from './src/shared/types.ts';
import {
  createAdInquiry,
  createSharedCollection,
  createSubmission,
  getApplicationsByIds,
  getSharedCollection,
  listApplications,
  listCuratedCollections,
  seedInitialData,
} from './src/server/db.ts';
import { isSafePublicHttpUrl, verifyAndRefreshCatalogue } from './src/server/importers.ts';
import { generateInstallScript } from './src/server/scripts.ts';

seedInitialData();

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '512kb' }));

function isValidOs(value: unknown): value is OperatingSystem {
  return value === 'windows' || value === 'macos' || value === 'linux';
}

// ============================================================================
// Favicon & Public Catalogue, Collections, Scripts & Submission APIs
// ============================================================================
app.get('/favicon.ico', (_req, res) => {
  res.setHeader('Content-Type', 'image/svg+xml');
  res.sendFile(path.resolve(process.cwd(), 'public', 'loadout-logo.svg'));
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/applications', (req, res) => {
  try {
    const search = typeof req.query['q'] === 'string' ? req.query['q'] : '';
    const category = typeof req.query['category'] === 'string' ? req.query['category'] : 'All';
    const rawOs = req.query['os'];
    const os: OperatingSystem | 'all' = isValidOs(rawOs) ? rawOs : 'all';
    const rawSort = req.query['sort'];
    const sort = rawSort === 'name' || rawSort === 'recent' ? rawSort : 'featured';

    const apps = listApplications({ search, category, os, sort });
    res.json({ applications: apps });
  } catch (error) {
    console.error('Failed to list applications:', error);
    res.status(500).json({ error: 'Unable to load application catalogue.' });
  }
});

app.get('/api/applications/:idOrSlug', (req, res) => {
  try {
    const param = String(req.params['idOrSlug'] ?? '').trim();
    const numeric = Number(param);
    const all = listApplications();
    const found =
      Number.isInteger(numeric) && numeric > 0
        ? all.find((a) => a.id === numeric)
        : all.find((a) => a.slug === param);
    if (!found) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    res.json({ application: found });
  } catch (error) {
    console.error('Failed to fetch application:', error);
    res.status(500).json({ error: 'Unable to load application details.' });
  }
});

app.get('/api/collections/curated', (_req, res) => {
  try {
    const collections = listCuratedCollections();
    res.json({ collections });
  } catch (error) {
    console.error('Failed to load curated collections:', error);
    res.status(500).json({ error: 'Unable to load curated collections.' });
  }
});

app.post('/api/collections/share', (req, res) => {
  try {
    const body = req.body as { title?: unknown; os?: unknown; appIds?: unknown };
    const os: OperatingSystem = isValidOs(body.os) ? body.os : 'windows';
    const rawIds = Array.isArray(body.appIds) ? body.appIds : [];
    const appIds = rawIds.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0);

    if (appIds.length === 0) {
      res.status(400).json({ error: 'Select at least one application before creating a share link.' });
      return;
    }
    if (appIds.length > 60) {
      res.status(400).json({ error: 'Collections are limited to 60 applications.' });
      return;
    }

    const title = typeof body.title === 'string' && body.title.trim() ? body.title.trim() : 'Shared Loadout';
    const collection = createSharedCollection({ title, os, appIds });
    res.status(201).json({ collection });
  } catch (error) {
    console.error('Failed to share collection:', error);
    res.status(500).json({ error: 'Unable to create shared collection link.' });
  }
});

app.get('/api/collections/share/:slug', (req, res) => {
  try {
    const slug = String(req.params['slug'] ?? '').trim();
    if (!/^[a-zA-Z0-9_-]{4,24}$/.test(slug)) {
      res.status(404).json({ error: 'Shared collection not found.' });
      return;
    }
    const collection = getSharedCollection(slug, true);
    if (!collection) {
      res.status(404).json({ error: 'Shared collection not found.' });
      return;
    }
    res.json({ collection });
  } catch (error) {
    console.error('Failed to load shared collection:', error);
    res.status(500).json({ error: 'Unable to load shared collection.' });
  }
});

app.post('/api/scripts/generate', (req, res) => {
  try {
    const body = req.body as { os?: unknown; appIds?: unknown; shareUrl?: unknown };
    const os: OperatingSystem = isValidOs(body.os) ? body.os : 'windows';
    const rawIds = Array.isArray(body.appIds) ? body.appIds : [];
    const appIds = rawIds.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0);
    if (appIds.length === 0) {
      res.status(400).json({ error: 'Select at least one application to generate a script.' });
      return;
    }
    const apps = getApplicationsByIds(appIds);
    const shareUrl =
      typeof body.shareUrl === 'string' && isSafePublicHttpUrl(body.shareUrl) ? body.shareUrl : undefined;
    const generated = generateInstallScript(apps, os, shareUrl);
    res.json(generated);
  } catch (error) {
    console.error('Failed to generate script:', error);
    res.status(500).json({ error: 'Unable to generate installation script.' });
  }
});

app.get('/api/scripts/download', (req: Request, res: Response) => {
  try {
    const rawOs = req.query['os'];
    const os: OperatingSystem = isValidOs(rawOs) ? rawOs : 'windows';
    const rawIds = typeof req.query['ids'] === 'string' ? req.query['ids'] : '';
    const appIds = rawIds
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((id) => Number.isInteger(id) && id > 0)
      .slice(0, 60);

    if (appIds.length === 0) {
      res.status(400).send('Select at least one application to download an installation script.');
      return;
    }

    const rawShare = typeof req.query['share'] === 'string' ? req.query['share'].trim() : '';
    const shareUrl = /^[a-zA-Z0-9_-]{4,24}$/.test(rawShare)
      ? `${req.protocol}://${req.get('host')}/c/${rawShare}`
      : undefined;

    const apps = getApplicationsByIds(appIds);
    const generated = generateInstallScript(apps, os, shareUrl);
    const payload =
      generated.language === 'powershell' ? '\uFEFF' + generated.script : generated.script;

    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${generated.filename}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).send(Buffer.from(payload, 'utf8'));
  } catch (error) {
    console.error('Failed to download script:', error);
    res.status(500).send('Unable to generate script download.');
  }
});

app.post('/api/submissions', (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const name = typeof body['name'] === 'string' ? body['name'].trim() : '';
    const publisher = typeof body['publisher'] === 'string' ? body['publisher'].trim() : '';
    const websiteUrl = typeof body['websiteUrl'] === 'string' ? body['websiteUrl'].trim() : '';
    const category = typeof body['category'] === 'string' ? body['category'].trim() : 'Utilities';
    const summary = typeof body['summary'] === 'string' ? body['summary'].trim() : '';
    const wingetId = typeof body['wingetId'] === 'string' ? body['wingetId'].trim() : '';
    const homebrewCask = typeof body['homebrewCask'] === 'string' ? body['homebrewCask'].trim() : '';
    const flatpakId = typeof body['flatpakId'] === 'string' ? body['flatpakId'].trim() : '';
    const submitterEmail = typeof body['submitterEmail'] === 'string' ? body['submitterEmail'].trim() : '';

    if (!name || !publisher || !summary || !isSafePublicHttpUrl(websiteUrl)) {
      res.status(400).json({
        error: 'Please provide application name, publisher, summary, and a valid public https:// website URL.',
      });
      return;
    }
    if (!wingetId && !homebrewCask && !flatpakId) {
      res.status(400).json({
        error: 'Include at least one official package manager identifier (WinGet ID, Homebrew Cask, or Flathub ID).',
      });
      return;
    }

    const submission = createSubmission({
      name,
      publisher,
      websiteUrl,
      category,
      summary,
      wingetId,
      homebrewCask,
      flatpakId,
      submitterEmail,
    });
    res.status(201).json({ submission });
  } catch (error) {
    console.error('Failed to save app submission:', error);
    res.status(500).json({ error: 'Unable to submit application.' });
  }
});

app.post('/api/advertise', (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const companyName = typeof body['companyName'] === 'string' ? body['companyName'].trim() : '';
    const contactName = typeof body['contactName'] === 'string' ? body['contactName'].trim() : '';
    const contactEmail = typeof body['contactEmail'] === 'string' ? body['contactEmail'].trim() : '';
    const appName = typeof body['appName'] === 'string' ? body['appName'].trim() : '';
    const websiteUrl = typeof body['websiteUrl'] === 'string' ? body['websiteUrl'].trim() : '';
    const notes = typeof body['notes'] === 'string' ? body['notes'].trim() : '';

    if (
      !companyName ||
      !contactName ||
      !contactEmail.includes('@') ||
      !appName ||
      !isSafePublicHttpUrl(websiteUrl)
    ) {
      res.status(400).json({
        error: 'Please complete all required fields with a valid email address and public website URL.',
      });
      return;
    }

    const inquiry = createAdInquiry({
      companyName,
      contactName,
      contactEmail,
      appName,
      websiteUrl,
      notes,
    });
    res.status(201).json({ inquiry });
  } catch (error) {
    console.error('Failed to save ad inquiry:', error);
    res.status(500).json({ error: 'Unable to record sponsorship inquiry.' });
  }
});

// Unknown API endpoints should return 404 JSON instead of SPA HTML
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// ============================================================================
// Vite / Static Hosting & Periodic Upstream Version Verification
// ============================================================================
async function startServer(): Promise<void> {
  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = isProd ? Number(process.env['PORT'] ?? 3000) : 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Loadout server listening on http://localhost:${port}`);
  });

  // Periodic background catalogue verification check every 24h
  setInterval(() => {
    verifyAndRefreshCatalogue(60).catch((err) =>
      console.error('Scheduled catalogue refresh error:', err),
    );
  }, 24 * 60 * 60 * 1000);
}

startServer().catch((err) => {
  console.error('Failed to start Loadout server:', err);
  process.exit(1);
});
