import { request } from '../../api/client';
export const expenseApi = {
  list: (month) => request(`/expenses?month=${encodeURIComponent(month)}`),
  summary: (month) => request(`/expenses/summary?month=${encodeURIComponent(month)}`),
  categories: () => request('/categories'),
  create: (expense) => request('/expenses', { method: 'POST', body: JSON.stringify(expense) }),
  update: (id, expense) =>
    request(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(expense) }),
  remove: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),
};
