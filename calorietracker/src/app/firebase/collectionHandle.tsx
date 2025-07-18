// DO NOT DO THIS IN LARGE PROJECTS

import type { NextApiRequest, NextApiResponse } from 'next';
import admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY!)),
  });
}

const db = admin.firestore();

type FirestoreOperator = '<' | '<=' | '==' | '!=' | '>=' | '>' | 'array-contains' | 'in' | 'array-contains-any' | 'not-in';

type Note = {
  id: string;
  title: string;
  content: string;
  userId: string;
  createdAt: FirebaseFirestore.Timestamp;
};

const getFilteredDocuments = async <T extends object>(
  collectionName: string,
  field: string,
  operator: FirestoreOperator,
  value: unknown
): Promise<T[]> => {
  const snapshot = await db
    .collection(collectionName)
    .where(field, operator, value)
    .get();

  const documents: T[] = [];
  snapshot.forEach((doc) => {
    documents.push({
      id: doc.id,
      ...doc.data(),
    } as T);
  });

  return documents;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { userId } = req.query;

  if (typeof userId !== 'string') {
    return res.status(400).json({ error: 'Invalid userId' });
  }

  try {
    const notes = await getFilteredDocuments<Note>('notes', 'userId', '==', userId);
    return res.status(200).json(notes);
  } catch (error) {
    console.error('Error fetching notes:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}


