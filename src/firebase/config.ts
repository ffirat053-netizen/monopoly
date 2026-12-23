import { FirebaseApp, initializeApp } from 'firebase/app';
import {
  Auth,
  GoogleAuthProvider,
  OAuthProvider,
  getAuth,
  signInAnonymously,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Firestore,
  doc,
  getDocFromServer,
  getFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

const isConfigComplete = Boolean(
  firebaseConfig &&
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.firestoreDatabaseId
);

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let authInstance: Auth | null = null;

if (isConfigComplete) {
  appInstance = initializeApp(firebaseConfig);
  dbInstance = getFirestore(appInstance, firebaseConfig.firestoreDatabaseId);
  authInstance = getAuth(appInstance);
}

export const firebaseConfigured = isConfigComplete;
export const db = dbInstance;
export const auth = authInstance;

export const ADMIN_EMAIL = 'ffurkanffirat@gmail.com';

export function isAdminEmail(email?: string | null): boolean {
  return Boolean(email && email.trim().toLowerCase() === ADMIN_EMAIL);
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const appleProvider = new OAuthProvider('apple.com');
appleProvider.addScope('email');
appleProvider.addScope('name');

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const user = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: user?.uid ?? null,
      email: user?.email ?? null,
      emailVerified: user?.emailVerified ?? null,
      isAnonymous: user?.isAnonymous ?? null,
      tenantId: user?.tenantId ?? null,
      providerInfo:
        user?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<{ ok: boolean; reason?: string }> {
  if (!db) {
    return { ok: false, reason: 'Firebase yapılandırması eksik' };
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return { ok: true };
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      return { ok: false, reason: 'Firebase bağlantısı kurulamadı (çevrimdışı).' };
    }
    // Permission denied means server responded cleanly and Firestore is reachable
    return { ok: true };
  }
}

export async function signInWithGoogle() {
  if (!auth) {
    throw new Error('Firebase yapılandırması eksik');
  }
  return signInWithPopup(auth, googleProvider);
}

export async function signInWithApple() {
  if (!auth) {
    throw new Error('Firebase yapılandırması eksik');
  }
  try {
    return await signInWithPopup(auth, appleProvider);
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code: unknown }).code)
        : '';
    if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') {
      throw new Error(
        'Apple ile giriş için Firebase Console > Authentication > Sign-in method bölümünden "Apple" sağlayıcısını etkinleştirin.'
      );
    }
    throw error;
  }
}

export async function signInAsGuest() {
  if (!auth) {
    throw new Error('Firebase yapılandırması eksik');
  }
  try {
    return await signInAnonymously(auth);
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code: unknown }).code)
        : '';
    if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') {
      throw new Error(
        'Misafir girişi için Firebase Console > Authentication > Sign-in method bölümünden "Anonymous (Anonim)" seçeneğini etkinleştirin veya Google ile giriş yapın.'
      );
    }
    throw error;
  }
}

export async function signOutUser() {
  if (!auth) return;
  await signOut(auth);
}
