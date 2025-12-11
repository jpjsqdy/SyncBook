export type TransactionType = 'expense' | 'income';

export interface Category {
    id: string;
    name: string;
    icon: string;
    type: TransactionType;
    color: string;
    isCustom?: boolean;
}

export interface Transaction {
    id: string;
    amount: number;
    type: TransactionType;
    categoryId: string;
    date: string; // ISO date string
    note?: string;
    tags?: string[];
    createdAt: number; // Timestamp
    updatedAt: number; // Timestamp
}

export interface AppData {
    transactions: Transaction[];
    categories: Category[];
    lastSyncTime?: number;
}
