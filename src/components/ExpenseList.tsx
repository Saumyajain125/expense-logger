import React, { useState } from 'react';
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { Trash2, Download, Calendar, TrendingUp, Edit, IndianRupee, X } from 'lucide-react';
import { Expense } from '../types';
import { exportToExcel } from '../utils/exportToExcel';

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (expenseId: string) => Promise<void>;
  onEdit: (expense: Expense) => void;
}

export const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, onDelete, onEdit }) => {
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [showAll, setShowAll] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);

  const filteredExpenses = showAll
    ? expenses
    : expenses.filter((expense) => {
        const expenseDate = parseISO(expense.date);
        const [year, month] = selectedMonth.split('-');
        const monthStart = startOfMonth(new Date(parseInt(year), parseInt(month) - 1));
        const monthEnd = endOfMonth(new Date(parseInt(year), parseInt(month) - 1));
        return isWithinInterval(expenseDate, { start: monthStart, end: monthEnd });
      });

  const groupedExpenses = filteredExpenses.reduce((groups, expense) => {
    const date = format(parseISO(expense.date), 'yyyy-MM-dd');
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(expense);
    return groups;
  }, {} as Record<string, Expense[]>);

  const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  const handleExport = () => {
    const [year, month] = selectedMonth.split('-');
    exportToExcel(expenses, String(parseInt(month) - 1), parseInt(year));
  };

  const openDeleteModal = (expense: Expense) => {
    setExpenseToDelete(expense);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setExpenseToDelete(null);
  };

  const confirmDelete = async () => {
    if (expenseToDelete) {
      await onDelete(expenseToDelete.id);
      closeDeleteModal();
    }
  };

  return (
    <>
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-emerald-100 rounded-lg">
              <Calendar className="w-5 h-5 text-emerald-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Expenses</h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={showAll}
                  onChange={(e) => setShowAll(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Show all</span>
              </label>

              {!showAll && (
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              )}
            </div>

            <button
              onClick={handleExport}
              disabled={filteredExpenses.length === 0}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
          </div>
        </div>

        {filteredExpenses.length > 0 && (
          <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-emerald-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <IndianRupee className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-600">
                Total {showAll ? '' : 'for selected month'}:
              </span>
              <span className="text-lg font-semibold text-gray-900">
                ₹{totalAmount.toFixed(2)}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="p-6">
        {filteredExpenses.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No expenses found</p>
            <p className="text-gray-400 text-sm mt-2">
              {showAll ? 'Add your first expense above' : 'Try selecting a different month'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedExpenses)
              .sort(([a], [b]) => b.localeCompare(a))
              .map(([date, dayExpenses]) => (
                <div key={date}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-medium text-gray-900">
                      {format(parseISO(date), 'EEEE, MMMM d, yyyy')}
                    </h3>
                    <span className="text-sm font-medium text-blue-600">
                      ₹{dayExpenses.reduce((sum, expense) => sum + expense.amount, 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {dayExpenses.map((expense) => (
                      <div
                        key={expense.id}
                        className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                      >
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                              {expense.category}
                            </span>
                            <span className="text-lg font-semibold text-gray-900">
                              ₹{expense.amount.toFixed(2)}
                            </span>
                          </div>
                          {expense.description && (
                            <p className="text-sm text-gray-600 mt-1">{expense.description}</p>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => onEdit(expense)}
                            className="p-2 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                            title="Edit expense"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openDeleteModal(expense)}
                            className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                            title="Delete expense"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && expenseToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Delete Expense</h3>
              <button
                onClick={closeDeleteModal}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="mb-6">
              <p className="text-gray-600 mb-4">
                Are you sure you want to delete this expense? This action cannot be undone.
              </p>
              
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500">Amount:</span>
                  <span className="font-semibold text-gray-900">₹{expenseToDelete.amount.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500">Category:</span>
                  <span className="text-gray-900">{expenseToDelete.category}</span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500">Date:</span>
                  <span className="text-gray-900">{format(parseISO(expenseToDelete.date), 'MMM d, yyyy')}</span>
                </div>
                {expenseToDelete.description && (
                  <div className="flex items-start justify-between">
                    <span className="text-sm text-gray-500">Description:</span>
                    <span className="text-gray-900 text-right max-w-48">{expenseToDelete.description}</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={closeDeleteModal}
                className="flex-1 py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-2 px-4 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors duration-200"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};