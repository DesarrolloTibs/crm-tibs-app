import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from '@core/services/expensesService';
import {
  getActiveUsers,
  INACTIVE_USERS_FILTER_LABEL,
  INACTIVE_USERS_FILTER_VALUE,
  isAssignedToInactiveUser,
} from '@core/services/usersService';
import type { Expense } from '@core/models/Expense';
import type { User as UserModel } from '@core/models/User';
import { useAuth } from '@features/auth';
import { useConfigStore } from '@/store/useConfigStore';
import useDebounce from '@shared/hooks/useDebounce';
import useNotification from '@shared/hooks/useNotification';
import type { ExpenseFiltersState } from '../components/ExpenseFiltersBar';

const INITIAL_FILTERS: ExpenseFiltersState = {
  concept: '',
  user: null,
  date: '',
};

export function useExpenses() {
  const { isAdmin } = useAuth();
  const { selectedTenant } = useConfigStore();
  const schemaName = selectedTenant?.schema_name;

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [users, setUsers] = useState<UserModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | undefined>(undefined);
  const [uploadingExpense, setUploadingExpense] = useState<Expense | null>(null);

  // Grouped filters state
  const [filters, setFilters] = useState<ExpenseFiltersState>(INITIAL_FILTERS);

  // Debounced concept for smooth typing
  const debouncedConcept = useDebounce(filters.concept, 250);

  // Reusable notification hook
  const { notification, showLoading, showSuccess, showError, showConfirmation } = useNotification();

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getExpenses();
      setExpenses(data);
    } catch {
      showError('No se pudieron cargar los gastos');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchExpenses();
    getActiveUsers()
      .then(d => setUsers([...d].sort((a, b) => a.username.localeCompare(b.username))))
      .catch(console.error);
  }, [fetchExpenses, schemaName]);

  const handleCreate = async (data: Partial<Expense>) => {
    showLoading('Registrando gasto...');
    try {
      await createExpense(data);
      setModalOpen(false);
      showSuccess('Gasto registrado correctamente');
      fetchExpenses();
    } catch {
      showError('No se pudo registrar el gasto');
    }
  };

  const handleUpdate = async (data: Partial<Expense>) => {
    if (!editingExpense?.id) return;
    showLoading('Actualizando gasto...');
    try {
      await updateExpense(editingExpense.id, data);
      setModalOpen(false);
      setEditingExpense(undefined);
      showSuccess('Gasto actualizado correctamente');
      fetchExpenses();
    } catch {
      showError('No se pudo actualizar el gasto');
    }
  };

  const handleDelete = useCallback(
    (expense: Expense) => {
      showConfirmation({
        title: 'Confirmar eliminación',
        message: `¿Eliminar el gasto "${expense.concepto}"?`,
        onConfirm: async () => {
          if (!expense.id) return;
          showLoading('Eliminando gasto...');
          try {
            await deleteExpense(expense.id);
            showSuccess('El gasto ha sido eliminado.');
            fetchExpenses();
          } catch {
            showError('No se pudo eliminar el gasto');
          }
        },
      });
    },
    [showConfirmation, showLoading, showSuccess, showError, fetchExpenses],
  );

  const handleFilterChange = useCallback(
    <K extends keyof ExpenseFiltersState>(key: K, value: ExpenseFiltersState[K]) => {
      setFilters(prev => ({ ...prev, [key]: value }));
    },
    [],
  );

  const handleClearFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
  }, []);

  const openCreateModal = () => {
    setEditingExpense(undefined);
    setModalOpen(true);
  };

  const openEditModal = (e: Expense) => {
    setEditingExpense(e);
    setModalOpen(true);
  };

  const openUploadModal = (e: Expense) => setUploadingExpense(e);
  const closeUploadModal = () => setUploadingExpense(null);
  const handleUploadSuccess = () => {
    closeUploadModal();
    fetchExpenses();
  };

  const activeUserIds = useMemo(
    () => new Set(users.map(u => u.id).filter((id): id is string => Boolean(id))),
    [users],
  );

  const userOptions = useMemo(() => {
    const base = users
      .filter((u): u is UserModel & { id: string } => !!u.id)
      .map(u => ({ value: u.id, label: u.username }));
    return isAdmin
      ? [...base, { value: INACTIVE_USERS_FILTER_VALUE, label: INACTIVE_USERS_FILTER_LABEL }]
      : base;
  }, [users, isAdmin]);

  const filteredExpenses = useMemo(() => {
    const c = debouncedConcept.trim().toLowerCase();
    return expenses.filter(e => {
      const matchesConcept = !c || (e.concepto || '').toLowerCase().includes(c);
      const ownerId = e.usuario?.id || (e as any).usuario_id;
      const matchesUser = !filters.user
        ? true
        : filters.user === INACTIVE_USERS_FILTER_VALUE
          ? isAssignedToInactiveUser(ownerId, e.usuario, activeUserIds)
          : ownerId === filters.user;
      const matchesDate = !filters.date || e.fecha.startsWith(filters.date);
      return matchesConcept && matchesUser && matchesDate;
    });
  }, [expenses, debouncedConcept, filters.user, filters.date, activeUserIds]);

  return {
    expenses: filteredExpenses,
    loading,
    modalOpen,
    setModalOpen,
    editingExpense,
    uploadingExpense,
    filters,
    userOptions,
    notification,
    handleFilterChange,
    handleClearFilters,
    handleCreate,
    handleUpdate,
    handleDelete,
    openCreateModal,
    openEditModal,
    openUploadModal,
    closeUploadModal,
    handleUploadSuccess,
  };
}

export default useExpenses;
