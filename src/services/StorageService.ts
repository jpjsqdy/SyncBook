import Taro from '@tarojs/taro';
import { AppData, Category, Transaction } from '../types/models';
import { WebDAVService } from './WebDAVService';

const STORAGE_KEY = 'expense_tracker_data';
const SETTINGS_KEY = 'expense_tracker_settings';

export interface AppSettings {
    webdavUrl?: string;
    username?: string;
    password?: string;
}

const DEFAULT_CATEGORIES: Category[] = [
    { id: '1', name: '餐饮', icon: 'food', type: 'expense', color: '#FF5722' },
    { id: '2', name: '交通', icon: 'transport', type: 'expense', color: '#2196F3' },
    { id: '3', name: '购物', icon: 'shopping', type: 'expense', color: '#E91E63' },
    { id: '4', name: '娱乐', icon: 'entertainment', type: 'expense', color: '#9C27B0' },
    { id: '5', name: '工资', icon: 'salary', type: 'income', color: '#4CAF50' },
];

export class StorageService {
    private static instance: StorageService;
    private data: AppData;
    private settings: AppSettings;
    private webdav: WebDAVService;

    private constructor() {
        this.data = {
            transactions: [],
            categories: DEFAULT_CATEGORIES,
        };
        this.settings = {};
        this.webdav = new WebDAVService();
        this.loadFromLocal();
    }

    public static getInstance(): StorageService {
        if (!StorageService.instance) {
            StorageService.instance = new StorageService();
        }
        return StorageService.instance;
    }

    private loadFromLocal() {
        try {
            const storedData = Taro.getStorageSync(STORAGE_KEY);
            if (storedData) {
                this.data = JSON.parse(storedData);
            }
            const storedSettings = Taro.getStorageSync(SETTINGS_KEY);
            if (storedSettings) {
                this.settings = JSON.parse(storedSettings);
            }
        } catch (e) {
            console.error('Failed to load local data', e);
        }
    }

    private saveToLocal() {
        try {
            Taro.setStorageSync(STORAGE_KEY, JSON.stringify(this.data));
        } catch (e) {
            console.error('Failed to save local data', e);
        }
    }

    private saveSettingsToLocal() {
        try {
            Taro.setStorageSync(SETTINGS_KEY, JSON.stringify(this.settings));
        } catch (e) {
            console.error('Failed to save settings', e);
        }
    }

    public getTransactions(): Transaction[] {
        return this.data.transactions;
    }

    public getCategories(): Category[] {
        return this.data.categories;
    }

    public getSettings(): AppSettings {
        return this.settings;
    }

    public saveSettings(settings: AppSettings) {
        this.settings = { ...this.settings, ...settings };
        this.saveSettingsToLocal();
    }

    public async addTransaction(transaction: Transaction) {
        this.data.transactions.unshift(transaction);
        this.saveToLocal();
    }

    public async updateTransaction(transaction: Transaction) {
        const index = this.data.transactions.findIndex(t => t.id === transaction.id);
        if (index > -1) {
            this.data.transactions[index] = transaction;
            this.saveToLocal();
        }
    }

    public async deleteTransaction(id: string) {
        this.data.transactions = this.data.transactions.filter(t => t.id !== id);
        this.saveToLocal();
    }

    public async addCategory(category: Category) {
        this.data.categories.push(category);
        this.saveToLocal();
    }

    public async updateCategory(category: Category) {
        const index = this.data.categories.findIndex(c => c.id === category.id);
        if (index > -1) {
            this.data.categories[index] = category;
            this.saveToLocal();
        }
    }

    public async deleteCategory(id: string) {
        // Allow deleting any category
        this.data.categories = this.data.categories.filter(c => c.id !== id);
        this.saveToLocal();
    }

    public async clearData() {
        this.data = {
            transactions: [],
            categories: DEFAULT_CATEGORIES
        };
        this.saveToLocal();
    }

    // Sync logic will be implemented later
    public async sync() {
        const { webdavUrl, username, password } = this.settings;
        if (!webdavUrl || !username || !password) {
            throw new Error('WebDAV not configured');
        }

        // Initialize WebDAV with current settings
        this.webdav = new WebDAVService(webdavUrl, username, password);

        if (!(await this.webdav.checkConnection())) {
            throw new Error('Failed to connect to WebDAV');
        }

        try {
            // 1. Download remote data
            const remoteContent = await this.webdav.getFile('expense_data.json');
            let remoteData: AppData = { transactions: [], categories: DEFAULT_CATEGORIES };

            if (remoteContent) {
                remoteData = typeof remoteContent === 'string' ? JSON.parse(remoteContent) : remoteContent;
            }

            // 2. Merge data (Simple merge: Union by ID, prefer local if modified recently? For now just union)
            // A better strategy would be to use timestamps.
            // Here we simply merge transactions based on ID.
            const mergedTransactions = [...this.data.transactions];
            const localIds = new Set(mergedTransactions.map(t => t.id));

            remoteData.transactions.forEach(remoteT => {
                if (!localIds.has(remoteT.id)) {
                    mergedTransactions.push(remoteT);
                } else {
                    // Conflict resolution: use the one with later updatedAt
                    const localT = mergedTransactions.find(t => t.id === remoteT.id)!;
                    if ((remoteT.updatedAt || 0) > (localT.updatedAt || 0)) {
                        Object.assign(localT, remoteT);
                    }
                }
            });

            // Merge categories similarly
            const mergedCategories = [...this.data.categories];
            const localCatIds = new Set(mergedCategories.map(c => c.id));

            remoteData.categories.forEach(remoteC => {
                if (!localCatIds.has(remoteC.id)) {
                    mergedCategories.push(remoteC);
                }
            });

            // Update local data
            this.data.transactions = mergedTransactions;
            this.data.categories = mergedCategories;
            this.saveToLocal();

            // 3. Upload merged data
            await this.webdav.putFile('expense_data.json', this.data);

            return true;
        } catch (e) {
            console.error('Sync failed:', e);
            throw e;
        }
    }
}
