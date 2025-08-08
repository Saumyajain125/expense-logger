import React from 'react';
import { ExpenseForm } from './ExpenseForm';
import { ExpenseList } from './ExpenseList';
import { CategoryManager } from './CategoryManager';
import { useExpenses } from '../hooks/useExpenses';
import { useAuth } from '../hooks/useAuth';
import { Expense } from '../types';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { expenses, addExpense, deleteExpense, updateExpense, loading } = useExpenses(user?.uid);
  const [editingExpense, setEditingExpense] = React.useState<Expense | null>(null);

  const handleAddExpense = async (expenseData: any) => {
    if (!user?.uid) return;
    
    if (editingExpense) {
      await updateExpense(editingExpense.id, expenseData);
      setEditingExpense(null);
    } else {
      await addExpense({
        ...expenseData,
        userId: user.uid,
      });
    }
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
  };

  const handleCancelEdit = () => {
    setEditingExpense(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <ExpenseForm 
            onSubmit={handleAddExpense} 
            editingExpense={editingExpense}
            onCancelEdit={handleCancelEdit}
          />
        </div>
        <div>
          <CategoryManager />
        </div>
      </div>
      
      <ExpenseList 
        expenses={expenses} 
        onDelete={deleteExpense} 
        onEdit={handleEditExpense}
      />
    </div>
  );
};