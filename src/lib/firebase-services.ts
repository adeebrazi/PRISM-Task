import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  type Firestore,
  type DocumentData,
  type WithFieldValue,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { Category, Task } from './types';

// Generic add function - now returns a promise and re-throws error on failure
function addDocument<T extends WithFieldValue<DocumentData>>(
  firestore: Firestore,
  path: string,
  data: T
) {
  const collRef = collection(firestore, path);
  return addDoc(collRef, data).catch((error) => {
    const permissionError = new FirestorePermissionError({
      path: path,
      operation: 'create',
      requestResourceData: data,
    });
    errorEmitter.emit('permission-error', permissionError);
    // Re-throw the error so that promise chains or Promise.all will fail
    throw error;
  });
}

// Generic update function
function updateDocument<T extends DocumentData>(
  firestore: Firestore,
  path: string,
  docId: string,
  data: Partial<T>
) {
  const docRef = doc(firestore, path, docId);
  updateDoc(docRef, data).catch((error) => {
    const permissionError = new FirestorePermissionError({
      path: `${path}/${docId}`,
      operation: 'update',
      requestResourceData: data,
    });
    errorEmitter.emit('permission-error', permissionError);
  });
}

// Generic delete function
function deleteDocument(firestore: Firestore, path: string, docId: string) {
  const docRef = doc(firestore, path, docId);
  deleteDoc(docRef).catch((error) => {
    const permissionError = new FirestorePermissionError({
      path: `${path}/${docId}`,
      operation: 'delete',
    });
    errorEmitter.emit('permission-error', permissionError);
  });
}


// Task specific functions
export const addTask = (
  firestore: Firestore,
  userId: string,
  taskData: WithFieldValue<Omit<Task, 'id'>>
) => {
  addDocument(firestore, `users/${userId}/tasks`, taskData);
};

export const updateTaskStatus = (
  firestore: Firestore,
  userId: string,
  taskId: string,
  data: Partial<Task>
) => {
  updateDocument(firestore, `users/${userId}/tasks`, taskId, data);
};

export const deleteTask = (firestore: Firestore, userId: string, taskId: string) => {
  deleteDocument(firestore, `users/${userId}/tasks`, taskId);
};

// Category specific functions
export const addCategory = (
  firestore: Firestore,
  userId: string,
  categoryData: Omit<Category, 'id'>
) => {
  return addDocument(firestore, `users/${userId}/categories`, categoryData);
};


// User profile service
export const upsertUserProfile = (firestore: Firestore, user: User) => {
    const userRef = doc(firestore, `users/${user.uid}`);
    const userData = {
        displayName: user.displayName,
        email: user.email,
        photoURL: user.photoURL
    };
    // Use setDoc with merge: true to create or update the user profile
    setDoc(userRef, userData, { merge: true }).catch((error) => {
        const permissionError = new FirestorePermissionError({
          path: userRef.path,
          operation: 'write',
          requestResourceData: userData,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw error;
    });
};
