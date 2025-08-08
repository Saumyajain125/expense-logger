import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { Category } from '../types';

const DEFAULT_CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Utilities',
  'Entertainment',
  'Shopping',
  'Healthcare',
  'Education',
  'Travel',
  'Other',
];

export const useCategories = (userId: string | undefined) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setCategories([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'categories'),
      where('userId', '==', userId)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const categoryList: Category[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        categoryList.push({
          id: doc.id,
          userId: data.userId,
          name: data.name,
          createdAt: data.createdAt?.toDate() || new Date(),
        });
      });

      // Sort categories by name on the client side
      categoryList.sort((a, b) => a.name.localeCompare(b.name));

      // If no custom categories exist, create default ones
      if (categoryList.length === 0) {
        createDefaultCategories(userId);
      }

      setCategories(categoryList);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  const createDefaultCategories = async (userId: string) => {
    try {
      const promises = DEFAULT_CATEGORIES.map((categoryName) =>
        addDoc(collection(db, 'categories'), {
          userId,
          name: categoryName,
          createdAt: Timestamp.now(),
        })
      );
      await Promise.all(promises);
    } catch (error) {
      console.error('Error creating default categories:', error);
    }
  };

  const addCategory = async (name: string) => {
    if (!userId) return;
    try {
      await addDoc(collection(db, 'categories'), {
        userId,
        name,
        createdAt: Timestamp.now(),
      });
    } catch (error) {
      console.error('Error adding category:', error);
    }
  };

  const deleteCategory = async (categoryId: string) => {
    try {
      await deleteDoc(doc(db, 'categories', categoryId));
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  const updateCategory = async (categoryId: string, name: string) => {
    try {
      await updateDoc(doc(db, 'categories', categoryId), { name });
    } catch (error) {
      console.error('Error updating category:', error);
    }
  };

  return {
    categories,
    loading,
    addCategory,
    deleteCategory,
    updateCategory,
  };
};