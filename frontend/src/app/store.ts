import {
  configureStore,
  createSlice,
  PayloadAction,
  createAsyncThunk,
} from '@reduxjs/toolkit';
import { Transaction, Settings, Category, TransactionFilters, SortOption } from '@/types';
import { db } from '@/core/database/db';

export const loadTransactions = createAsyncThunk(
  'transactions/load',
  async () => {
    return await db.transactions.orderBy('transactionDate').reverse().toArray();
  },
);

export const loadCategories = createAsyncThunk(
  'categories/load',
  async () => {
    return await db.categories.toArray();
  },
);

export const addTransaction = createAsyncThunk(
  'transactions/add',
  async (transaction: Omit<Transaction, 'id'>) => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const newTransaction: Transaction = {
      ...transaction,
      id,
      createdAt: now,
      updatedAt: now,
      isUserVerified: true,
    };
    await db.transactions.add(newTransaction);
    return newTransaction;
  },
);

export const updateTransaction = createAsyncThunk(
  'transactions/update',
  async ({
    id,
    updates,
  }: {
    id: string;
    updates: Partial<Omit<Transaction, 'id' | 'updatedAt'>>;
  }) => {
    const transaction = await db.transactions.get(id);
    if (!transaction) return null;
    const updated: Transaction = {
      ...transaction,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    await db.transactions.put(updated as Transaction);
    return updated;
  },
);

export const deleteTransaction = createAsyncThunk(
  'transactions/delete',
  async (id: string) => {
    await db.transactions.delete(id);
    return id;
  },
);

export const deleteAllTransactions = createAsyncThunk(
  'transactions/deleteAll',
  async () => {
    await db.transactions.clear();
    return true;
  },
);

export const loadSettings = createAsyncThunk('settings/load', async () => {
  return await db.getSettings();
});

export const updateSettings = createAsyncThunk(
  'settings/update',
  async (settings: Settings) => {
    await db.updateSettings(settings);
    return settings;
  }
);

interface TransactionsState {
  items: Transaction[];
  loading: boolean;
  error: string | null;
  filters: TransactionFilters;
  sort: SortOption;
  searchQuery: string;
}

const initialState: TransactionsState = {
  items: [],
  loading: false,
  error: null,
  filters: {},
  sort: 'newest',
  searchQuery: '',
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState: {} as Settings,
  reducers: {
    setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
      (state as any).theme = action.payload;
    },
    setLanguage: (state, action: PayloadAction<string>) => {
      (state as any).language = action.payload;
    },
    setCurrency: (state, action: PayloadAction<string>) => {
      (state as any).currency = action.payload;
    },
    toggleAId: (state) => {
      (state as any).aiEnabled = !state.aiEnabled;
    },
    toggleWebgpu: (state) => {
      (state as any).webgpuEnabled = !state.webgpuEnabled;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loadSettings.fulfilled, (state, action) => {
      return action.payload;
    });
    builder.addCase(updateSettings.fulfilled, (state, action) => {
      return action.payload;
    });
  },
});

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<TransactionFilters>) => {
      state.filters = action.payload;
    },
    setSort: (state, action: PayloadAction<SortOption>) => {
      state.sort = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    clearFilters: (state) => {
      state.filters = {};
      state.searchQuery = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(loadTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to load transactions';
      })
      .addCase(addTransaction.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateTransaction.fulfilled, (state, action) => {
        if (action.payload) {
          const index = state.items.findIndex((t) => t.id === action.payload!.id);
          if (index >= 0) {
            state.items[index] = action.payload;
          }
        }
      })
      .addCase(deleteTransaction.fulfilled, (state, action) => {
        state.items = state.items.filter((t) => t.id !== action.payload);
      })
      .addCase(deleteAllTransactions.fulfilled, (state) => {
        state.items = [];
      })
      .addCase(loadCategories.fulfilled, (state: any, action) => {
        (state as any).categories = action.payload;
      });
  },
});

export const { setTheme, setLanguage, setCurrency, toggleAId, toggleWebgpu } = settingsSlice.actions;
export const { setFilters, setSort, setSearchQuery, clearFilters } = transactionsSlice.actions;

export const store = configureStore({
  reducer: {
    settings: settingsSlice.reducer,
    transactions: transactionsSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: {
        ignoredActions: ['transactions/sync'],
        ignoredPaths: ['transactions.items'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;