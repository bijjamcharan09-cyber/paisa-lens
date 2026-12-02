/** AI Services - On-device ML inference for PaisaLens */

import { Transaction, CategoryResult, Category } from '@/types';

export interface ClassificationModel {
  load(): Promise<void>;
  categorize(transaction: {
    amount: number;
    merchant: string;
    description?: string;
  }): Promise<CategoryResult>;
  isAvailable(): boolean;
}

export interface AICategorizationService {
  categorize(transaction: Transaction): Promise<CategoryResult | null>;
  isAiEnabled(): boolean;
  getModelStatus(): { loaded: boolean; progress?: number; error?: string };
}

let aiEnabled = true;
let modelLoaded = false;
let modelLoadError: string | undefined;
let modelLoadProgress = 0;

export const aiService: AICategorizationService = {
  async categorize(_transaction: Transaction): Promise<CategoryResult | null> {
    if (!aiEnabled || !modelLoaded) {
      return null;
    }

    try {
      // Future: Load actual model and run inference
      // For now, return null to fall back to rule-based
      return null;
    } catch (error) {
      modelLoadError = error instanceof Error ? error.message : 'Unknown error';
      return null;
    }
  },

  isAiEnabled(): boolean {
    return aiEnabled;
  },

  getModelStatus(): { loaded: boolean; progress?: number; error?: string } {
    return {
      loaded: modelLoaded,
      progress: modelLoadProgress,
      ...(modelLoadError !== undefined ? { error: modelLoadError } : {}),
    };
  },
};

// Settings management
export function setAiEnabled(enabled: boolean): void {
  aiEnabled = enabled;
}

export function setModelLoaded(loaded: boolean, error?: string): void {
  modelLoaded = loaded;
  if (error) {
    modelLoadError = error;
  } else {
    modelLoadError = undefined;
  }
}

export function updateModelProgress(progress: number): void {
  modelLoadProgress = progress;
}

// Rule-based categorization fallback
export const ruleBasedCategorizer = {
  categorize(merchant: string): string | null {
    const normalized = merchant.toLowerCase().trim();

    const rules: [string[], Category['name']][] = [
      [['domino', 'pizza', 'food', 'rest', 'restaurant', 'cafe', 'coffee', 'diner', 'eatery'], 'Food & Dining'],
      [['reliance', 'big bazaar', 'd-mart', 'spar', 'grocery', 'supermarket'], 'Groceries'],
      [['uber', 'ola', 'taxi', 'cab', 'auto', 'train', 'bus', 'flight'], 'Transportation'],
      [['shell', 'iocl', 'bp', 'petrol', 'fuel', 'diesel'], 'Fuel'],
      [['nike', 'adidas', 'republic', 'myntra', 'flipkart', 'amazon', 'shop'], 'Shopping'],
      [['netflix', 'spotify', 'youtube', 'amazon prime', 'zomato', 'swiggy'], 'Entertainment'],
      [['apollo', 'pharmacy', 'medlife', 'pharmacy'], 'Healthcare'],
      [['upsc', 'gate', 'jee', 'neet', 'coaching', 'tuition'], 'Education'],
      [['electricity', 'water', 'gas', 'bill', 'rent', 'loan'], 'Bills & Utilities'],
    ];

    for (const [keywords, category] of rules) {
      if (keywords.some((kw) => normalized.includes(kw))) {
        return category;
      }
    }

    return null;
  },
};