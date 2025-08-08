import * as XLSX from 'xlsx';
import { format } from 'date-fns';
import { Expense } from '../types';

export const exportToExcel = (expenses: Expense[], month: string, year: number) => {
  const filteredExpenses = expenses.filter((expense) => {
    const expenseDate = new Date(expense.date);
    return expenseDate.getMonth() === parseInt(month) && expenseDate.getFullYear() === year;
  });

  const worksheetData = filteredExpenses.map((expense) => ({
    Date: format(new Date(expense.date), 'yyyy-MM-dd'),
    'Amount (₹)': expense.amount,
    Category: expense.category,
    Description: expense.description,
  }));

  const worksheet = XLSX.utils.json_to_sheet(worksheetData);
  const workbook = XLSX.utils.book_new();
  
  const monthName = format(new Date(year, parseInt(month), 1), 'MMMM');
  XLSX.utils.book_append_sheet(workbook, worksheet, `${monthName} ${year}`);

  const fileName = `expenses-${monthName}-${year}.xlsx`;
  XLSX.writeFile(workbook, fileName);
};