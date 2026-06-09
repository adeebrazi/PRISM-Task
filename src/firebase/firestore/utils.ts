import { useMemo } from 'react';
import { Query, CollectionReference, DocumentReference } from 'firebase/firestore';

// Helper to stabilize Firebase query/reference objects for use in hooks
export function useMemoFirebase<T extends Query | CollectionReference | DocumentReference | null>(
  factory: () => T,
  deps: any[]
): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(factory, deps);
}
