/**
 * Idempotent seed script for the sandboxed Read-Only Demo Admin account & sample data.
 * Safe to run on both empty and populated databases — never modifies real data.
 *
 * Usage:  npm run seed:demo   (or: node seedDemoAdmin.js)
 */

import 'dotenv/config';
import { ensureDemoAdminReady } from './services/demoAdminService.js';

try {
  const demoUser = await ensureDemoAdminReady();
  console.log(`Demo Admin ready: ${demoUser.email} (uid: ${demoUser.uid})`);
  process.exit(0);
} catch (err) {
  console.error('Failed to seed demo admin:', err.message);
  process.exit(1);
}
