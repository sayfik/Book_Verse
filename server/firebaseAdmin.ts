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

function getExplicitServiceAccount(): {
  projectId: string;
  clientEmail: string;
  privateKey: string;
} | null {
  const { projectId } = getFirebaseProjectMeta();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();

  if (
    !clientEmail ||
    clientEmail.startsWith('YOUR_') ||
    !rawPrivateKey ||
    rawPrivateKey.startsWith('YOUR_')
  ) {
    return null;
  }

  return {
    projectId,
    clientEmail,
    privateKey: rawPrivateKey.replace(/\\n/g, '\n'),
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
    logger.info('firebase-admin', 'Initializing Firebase Admin SDK with service account credentials', {
      projectId: serviceAccount.projectId,
    });
    return initializeApp({
      credential: cert(serviceAccount),
      projectId: serviceAccount.projectId,
    });
  }

  // Token verification with verifyIdToken(token) works on all projects without IAM.
  return initializeApp({ projectId });
}

let cachedFirestore: Firestore | null = null;

/**
 * Returns a Firebase Admin Firestore instance when service account credentials
 * are explicitly configured (e.g. Railway deployment). Returns null when running
 * without server-side IAM credentials so callers can fall back cleanly.
 */
export function getFirebaseAdminFirestore(): Firestore | null {
  if (!isAdminFirestoreConfigured()) {
    return null;
  }
  if (cachedFirestore) {
    return cachedFirestore;
  }
  const app = getFirebaseAdminApp();
  const { firestoreDatabaseId } = getFirebaseProjectMeta();
  cachedFirestore =
    firestoreDatabaseId && firestoreDatabaseId !== '(default)'
      ? getFirestore(app, firestoreDatabaseId)
      : getFirestore(app);
  return cachedFirestore;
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
