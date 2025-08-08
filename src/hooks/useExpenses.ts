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
import { Expense } from '../types';

export const useExpenses = (userId: string | undefined) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setExpenses([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'expenses'),
      where('userId', '==', userId)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const expenseList: Expense[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        expenseList.push({
          id: doc.id,
          userId: data.userId,
          amount: data.amount,
          date: data.date,
          category: data.category,
          description: data.description,
          createdAt: data.createdAt?.toDate() || new Date(),
        });
      });
      // Sort expenses by date on the client side
      const sortedExpenses = expenseList.sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      setExpenses(sortedExpenses);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  const addExpense = async (expense: Omit<Expense, 'id' | 'createdAt'>) => {
    try {
      await addDoc(collection(db, 'expenses'), {
        ...expense,
        createdAt: Timestamp.now(),
      });
    } catch (error) {
      console.error('Error adding expense:', error);
    }
  };

  const deleteExpense = async (expenseId: string) => {
    try {
      await deleteDoc(doc(db, 'expenses', expenseId));
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  const updateExpense = async (expenseId: string, updates: Partial<Expense>) => {
    try {
      await updateDoc(doc(db, 'expenses', expenseId), updates);
    } catch (error) {
      console.error('Error updating expense:', error);
    }
  };

  return {
    expenses,
    loading,
    addExpense,
    deleteExpense,
    updateExpense,
  };
};