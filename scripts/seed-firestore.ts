/**
 * Optional CLI seed script for user-owned Firebase projects with Service Account credentials.
 * Inserts all 6 multilingual categories and 20 BookVerse editions into Cloud Firestore.
 *
 * Usage:
 *   npx tsx scripts/seed-firestore.ts
 *
 * Required environment variables (.env):
 *   FIREBASE_PROJECT_ID
 *   FIREBASE_CLIENT_EMAIL
 *   FIREBASE_PRIVATE_KEY
 *   FIREBASE_DATABASE_ID (optional, falls back to firebase-applet-config.json)
 */

import 'dotenv/config';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';
import { BOOKS } from '../src/data/books.ts';
import { SEED_CATEGORIES } from '../src/data/categoriesSeed.ts';

function getDatabaseId(): string | undefined {
  if (process.env.FIREBASE_DATABASE_ID) return process.env.FIREBASE_DATABASE_ID;
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const raw = fs.readFileSync(cfgPath, 'utf-8');
    const parsed = JSON.parse(raw) as { firestoreDatabaseId?: string };
    return parsed.firestoreDatabaseId && parsed.firestoreDatabaseId !== '(default)'
      ? parsed.firestoreDatabaseId
      : undefined;
  } catch {
    return undefined;
  }
}

async function main() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    console.error(
      'Missing FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, or FIREBASE_PRIVATE_KEY in environment.'
    );
    console.error('Alternatively, sign in as an admin at /admin and click "Seed 6 Categories & 20 Books".');
    process.exit(1);
  }

  const app =
    getApps()[0] ??
    initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
      projectId,
    });

  const databaseId = getDatabaseId();
  const db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);

  const batch = db.batch();
  let catCount = 0;
  let bookCount = 0;

  for (const cat of SEED_CATEGORIES) {
    const ref = db.collection('categories').doc(cat.id);
    batch.set(
      ref,
      {
        id: cat.id,
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        displayOrder: cat.displayOrder,
        published: cat.published,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
    catCount += 1;
  }

  for (const book of BOOKS) {
    const ref = db.collection('books').doc(book.id);
    const { reviews: _ignored, ...rest } = book;
    batch.set(
      ref,
      {
        ...rest,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
    bookCount += 1;
  }

  await batch.commit();
  console.log(`Seeded ${catCount} categories and ${bookCount} books into Cloud Firestore.`);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
