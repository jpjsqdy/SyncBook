export interface ExpenseItem {
    id: string;
    amount: number;
    category: string;
    date: string; // YYYY-MM-DD
    note: string;
    timestamp: number; // Last modification time
}

export interface SyncState {
    lastSyncTime: number;
    status: 'idle' | 'syncing' | 'success' | 'error';
    error?: string;
}

export interface AppData {
    expenses: ExpenseItem[];
    lastModified: number;
}
