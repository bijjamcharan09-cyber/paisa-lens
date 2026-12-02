import { Dexie } from 'dexie';
import { Transaction, MerchantMapping, ModelInfo, Settings, Category } from '@/types';

export interface TransactionsTable extends Transaction {}

export interface CategoriesTable extends Category {}

export interface MerchantMappingsTable extends MerchantMapping {}

export interface ModelsTable extends ModelInfo {}

export interface SettingsTable extends Settings {}

export class PaisaLensDB extends Dexie {
  transactions!: Dexie.Table<TransactionsTable, string>;
  categories!: Dexie.Table<CategoriesTable, string>;
  merchantMappings!: Dexie.Table<MerchantMappingsTable, string>;
  models!: Dexie.Table<ModelsTable, string>;
  settings!: Dexie.Table<SettingsTable, string>;

  constructor() {
    super('PaisaLensDB', {
      version: 1,
      transactions: {
        primKey: 'id',
        indexes: [
          '[transactionDate+transactionType]',
          '[transactionDate+categoryId]',
          '[transactionDate+paymentMethod]',
          'transactionDate',
          'transactionType',
          'categoryId',
          'paymentMethod',
          'status',
          'merchant',
          'isUserVerified',
          'referenceId',
        ],
      },
      categories: {
        primKey: 'id',
        indexes: ['name', 'isDefault'],
      },
      merchantMappings: {
        primKey: 'id',
        indexes: ['normalizedMerchant', 'categoryId', 'createdAt'],
      },
      models: {
        primKey: 'id',
        indexes: ['name', 'lastUsed'],
      },
      settings: {
        primKey: 'key',
      },
    });

    this.transactions = this.table('transactions');
    this.categories = this.table('categories');
    this.merchantMappings = this.table('merchantMappings');
    this.models = this.table('models');
    this.settings = this.table('settings');

    this.on('creating', async (object, _context) => {
      if (object.table === 'categories' && !object.isNewObject) {
        const existingCount = await this.categories.count();
        if (existingCount === 0) {
          await this.seedCategories();
        }
      }
    });
  }

  async seedCategories(): Promise<void> {
    const now = new Date().toISOString();
    const defaultCategories: Category[] = [
      { id: 'cat-1', name: 'Food & Dining', description: 'Restaurants, cafes, food delivery', icon: '🍽️', color: '#f97316', isDefault: true, createdAt: now },
      { id: 'cat-2', name: 'Groceries', description: 'Supermarkets, grocery stores', icon: '🛒', color: '#22c55e', isDefault: true, createdAt: now },
      { id: 'cat-3', name: 'Transportation', description: 'Transport services, taxis, rideshare', icon: '🚗', color: '#3b82f6', isDefault: true, createdAt: now },
      { id: 'cat-4', name: 'Fuel', description: 'Petrol, diesel, fuel stations', icon: '⛽', color: '#eab308', isDefault: true, createdAt: now },
      { id: 'cat-5', name: 'Shopping', description: 'Shopping malls, e-commerce', icon: '🛍️', color: '#ec4899', isDefault: true, createdAt: now },
      { id: 'cat-6', name: 'Entertainment', description: 'Movies, subscriptions, games', icon: '🎬', color: '#a855f7', isDefault: true, createdAt: now },
      { id: 'cat-7', name: 'Healthcare', description: 'Hospitals, pharmacies, medical', icon: '🏥', color: '#dc2626', isDefault: true, createdAt: now },
      { id: 'cat-8', name: 'Education', description: 'Schools, courses, books', icon: '📚', color: '#16a34a', isDefault: true, createdAt: now },
      { id: 'cat-9', name: 'Bills & Utilities', description: 'Electricity, water, internet', icon: '⚡', color: '#06b6d4', isDefault: true, createdAt: now },
      { id: 'cat-10', name: 'Rent', description: 'Home rent, accommodation', icon: '🏠', color: '#8b5cf6', isDefault: true, createdAt: now },
      { id: 'cat-11', name: 'Travel', description: 'Flights, hotels, travel', icon: '✈️', color: '#ea580c', isDefault: true, createdAt: now },
      { id: 'cat-12', name: 'Transfers', description: 'Money transfers, remittances', icon: '💸', color: '#10b981', isDefault: true, createdAt: now },
      { id: 'cat-13', name: 'Investments', description: 'Stock market, investments', icon: '📈', color: '#059669', isDefault: true, createdAt: now },
      { id: 'cat-14', name: 'Personal Care', description: 'Beauty, wellness, personal', icon: '💅', color: '#db2777', isDefault: true, createdAt: now },
      { id: 'cat-15', name: 'Other', description: 'Miscellaneous expenses', icon: '📦', color: '#6b7280', isDefault: true, createdAt: now },
    ];

    await this.categories.bulkAdd(defaultCategories);
  }

  async getDefaultSettings(): Promise<Settings> {
    return {
      theme: 'light',
      language: 'en',
      currency: 'INR',
      aiEnabled: true,
      webgpuEnabled: true,
      lastBackup: '',
      autoCategorize: true,
      notifications: true,
      confirmBeforeDelete: true,
      showTutorial: true,
    };
  }

  async getSettings(): Promise<Settings> {
    const settings = await this.settings.get('default');
    if (settings) {
      return settings;
    }
    const defaultSettings = await this.getDefaultSettings();
    await this.settings.put('default', defaultSettings);
    return defaultSettings;
  }

  async updateSettings(settings: Settings): Promise<void> {
    await this.settings.put('default', settings);
  }
}

export const db = new PaisaLensDB();

export { Dexie };