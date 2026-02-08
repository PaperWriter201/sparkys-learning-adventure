
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { UserProgress } from '../types';
import { APP_STORAGE_KEY } from '../constants';

export async function loadProgress(uid: string): Promise<UserProgress | null> {
  try {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserProgress;
    }
  } catch (err) {
    console.warn('Firestore load failed, falling back to localStorage:', err);
  }

  const saved = localStorage.getItem(APP_STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved) as UserProgress;
    } catch {
      return null;
    }
  }

  return null;
}

export async function saveProgress(uid: string, progress: UserProgress): Promise<void> {
  localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(progress));

  try {
    const docRef = doc(db, 'users', uid);
    await setDoc(docRef, progress, { merge: true });
  } catch (err) {
    console.warn('Firestore save failed, saved to localStorage only:', err);
  }
}

export async function migrateLocalToFirestore(uid: string): Promise<UserProgress | null> {
  const saved = localStorage.getItem(APP_STORAGE_KEY);
  if (!saved) return null;

  try {
    const localProgress = JSON.parse(saved) as UserProgress;
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      await setDoc(docRef, localProgress);
      return localProgress;
    }

    return docSnap.data() as UserProgress;
  } catch (err) {
    console.warn('Migration failed:', err);
    return JSON.parse(saved) as UserProgress;
  }
}

export function loadProgressLocal(): UserProgress | null {
  const saved = localStorage.getItem(APP_STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved) as UserProgress;
    } catch {
      return null;
    }
  }
  return null;
}

export function saveProgressLocal(progress: UserProgress): void {
  localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(progress));
}
