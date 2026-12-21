import fs from 'fs';
import path from 'path';
import { cert, getApp, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { logger } from './utils/logger.ts';

interface AppletFirebaseConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
}

function readAppletConfig(): AppletFirebaseConfig {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, 'utf8')) as AppletFirebaseConfig;
    }
  } catch {
    // Fallback handled by env vars
  }
  return {};
}

export function getFirebaseProjectMeta(): { projectId: string; firestoreDatabaseId: string } {
  const appletCfg = readAppletConfig();

  const envProjectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const projectId =
    envProjectId && !envProjectId.startsWith('YOUR_')
      ? envProjectId
      : appletCfg.projectId && appletCfg.projectId !== 'remixed-project-id'
      ? appletCfg.projectId
      : 'voice-recorder-d57ea';

  const envDbId = process.env.FIREBASE_DATABASE_ID?.trim();
  const firestoreDatabaseId =
    envDbId && !envDbId.startsWith('YOUR_')
      ? envDbId
      : appletCfg.firestoreDatabaseId && appletCfg.firestoreDatabaseId !== 'remixed-firestore-database-id'
      ? appletCfg.firestoreDatabaseId
      : '(default)';

  return { projectId, firestoreDatabaseId };
}

function stripWrappingQuotesAndComma(raw: string): string {
  let val = raw.trim();
  if (val.endsWith(',')) {
    val = val.slice(0, -1).trim();
  }
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1).trim();
  }
  return val;
}

function getExplicitServiceAccount(): {
  projectId: string;
  clientEmail: string;
  privateKey: string;
} | null {
  const { projectId } = getFirebaseProjectMeta();
  const rawClientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!rawClientEmail || !rawPrivateKey) {
    return null;
  }

  const clientEmail = stripWrappingQuotesAndComma(rawClientEmail);
  const cleanedKey = stripWrappingQuotesAndComma(rawPrivateKey)
    .replace(/\\r\\n/g, '\n')
    .replace(/\\n/g, '\n');

  if (
    !clientEmail ||
    clientEmail.startsWith('YOUR_') ||
    !cleanedKey ||
    cleanedKey.startsWith('YOUR_') ||
    !cleanedKey.includes('BEGIN PRIVATE KEY') ||
    !cleanedKey.includes('END PRIVATE KEY')
  ) {
    if (cleanedKey && !cleanedKey.startsWith('YOUR_')) {
      logger.warn(
        'firebase-admin',
        'FIREBASE_PRIVATE_KEY is missing BEGIN/END PRIVATE KEY markers; skipping Admin Firestore init'
      );
    }
    return null;
  }

  return {
    projectId,
    clientEmail,
    privateKey: cleanedKey,
  };
}

export function isAdminFirestoreConfigured(): boolean {
  return Boolean(getExplicitServiceAccount() || process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim());
}

export function getFirebaseAdminApp(): App {
  if (getApps().length > 0) {
    return getApp();
  }

  const { projectId } = getFirebaseProjectMeta();
  const serviceAccount = getExplicitServiceAccount();

  if (serviceAccount) {
    try {
      logger.info('firebase-admin', 'Initializing Firebase Admin SDK with service account credentials', {
        projectId: serviceAccount.projectId,
      });
      return initializeApp({
        credential: cert(serviceAccount),
        projectId: serviceAccount.projectId,
      });
    } catch (err) {
      logger.error('firebase-admin', 'Failed to initialize Firebase Admin SDK with service account; falling back to projectId-only mode', {
        error: err,
      });
    }
  }

  // Token verification with verifyIdToken(token) works on all projects without IAM.
  return initializeApp({ projectId });
}

let cachedFirestore: Firestore | null = null;
let firestoreInitFailed = false;

/**
 * Returns a Firebase Admin Firestore instance when service account credentials
 * are explicitly configured (e.g. Railway deployment). Returns null when running
 * without server-side IAM credentials so callers can fall back cleanly.
 */
export function getFirebaseAdminFirestore(): Firestore | null {
  if (firestoreInitFailed || !isAdminFirestoreConfigured()) {
    return null;
  }
  if (cachedFirestore) {
    return cachedFirestore;
  }
  try {
    const app = getFirebaseAdminApp();
    const { firestoreDatabaseId } = getFirebaseProjectMeta();
    cachedFirestore =
      firestoreDatabaseId && firestoreDatabaseId !== '(default)'
        ? getFirestore(app, firestoreDatabaseId)
        : getFirestore(app);
    return cachedFirestore;
  } catch (err) {
    firestoreInitFailed = true;
    logger.error('firebase-admin', 'Failed to initialize Admin Firestore instance', { error: err });
    return null;
  }
}

export async function verifyFirebaseIdToken(idToken: string): Promise<DecodedIdToken> {
  const app = getFirebaseAdminApp();
  const auth = getAuth(app);
  return auth.verifyIdToken(idToken);
}

const BOOTSTRAPPED_ADMIN_EMAILS = ['komilsay777@gmail.com'];

export function isVerifiedAdminClaims(decoded: DecodedIdToken): boolean {
  if (!decoded.email_verified) {
    return false;
  }
  if (decoded.admin === true || decoded.role === 'admin') {
    return true;
  }
  const envAdmins = (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const allowlist = new Set([...BOOTSTRAPPED_ADMIN_EMAILS, ...envAdmins]);
  const email = (decoded.email ?? '').toLowerCase();
  return allowlist.has(email);
}
