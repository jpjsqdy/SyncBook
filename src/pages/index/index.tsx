import React, { Component, PropsWithChildren } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { StorageService } from '../../services/StorageService'
import { getStartOfDay, getEndOfDay, getStartOfWeek, getEndOfWeek, getStartOfMonth, getEndOfMonth, ViewMode } from '../../utils/dateUtils'
import TransactionList from '../../components/TransactionList'
import { Transaction, Category } from '../../types/models'
import './index.scss'

interface State {
    transactions: Transaction[];
    categories: Category[];
    income: number;
    expense: number;
    balance: number;
    syncing: boolean;
    viewMode: ViewMode;
}

export default class Index extends Component<PropsWithChildren, State> {
    private storage: StorageService;

    constructor(props) {
        super(props);
        this.state = {
            transactions: [],
            categories: [],
            income: 0,
            expense: 0,
            balance: 0,
            syncing: false,
            viewMode: 'day'
        };
        this.storage = StorageService.getInstance();
    }

    componentDidShow() {
        this.loadData();
    }

    loadData() {
        const allTransactions = this.storage.getTransactions();
        const categories = this.storage.getCategories();
        const { viewMode } = this.state;

        const now = new Date();
        let start: Date, end: Date;

        switch (viewMode) {
            case 'day':
                start = getStartOfDay(now);
                end = getEndOfDay(now);
                break;
            case 'week':
                start = getStartOfWeek(now);
                end = getEndOfWeek(now);
                break;
            case 'month':
                start = getStartOfMonth(now);
                end = getEndOfMonth(now);
                break;
            default:
                start = getStartOfDay(now);
                end = getEndOfDay(now);
        }

        const transactions = allTransactions.filter(t => {
            const d = new Date(t.date);
            return d >= start && d <= end;
        });

        // Calculate period income/expense (for display)
        let periodIncome = 0;
        let periodExpense = 0;

        transactions.forEach(t => {
            if (t.type === 'income') {
                periodIncome += t.amount;
            } else {
                periodExpense += t.amount;
            }
        });

        // Calculate total balance (all time)
        let totalIncome = 0;
        let totalExpense = 0;

        allTransactions.forEach(t => {
            if (t.type === 'income') {
                totalIncome += t.amount;
            } else {
                totalExpense += t.amount;
            }
        });

        this.setState({
            transactions,
            categories,
            income: periodIncome,
            expense: periodExpense,
            balance: totalIncome - totalExpense
        });
    }

    handleRangeChange = (mode: ViewMode) => {
        this.setState({ viewMode: mode }, () => {
            this.loadData();
        });
    }

    handleAdd = () => {
        Taro.navigateTo({ url: '/pages/add/index' });
    }

    handleSync = async () => {
        this.setState({ syncing: true });
        try {
            await this.storage.sync();
            Taro.showToast({ title: '同步成功', icon: 'success' });
            this.loadData();
        } catch (error) {
            console.error('Sync failed:', error);
            Taro.showToast({
                title: error.message || '同步失败',
                icon: 'none',
                duration: 2000
            });
        } finally {
            this.setState({ syncing: false });
        }
    }

    handleSettings = () => {
        Taro.navigateTo({ url: '/pages/settings/index' });
    }

    handleEdit = (transaction: Transaction) => {
        Taro.navigateTo({
            url: `/pages/add/index?id=${transaction.id}`
        });
    }

    handleDelete = (id: string) => {
        Taro.showModal({
            title: '确认删除',
            content: '确定要删除这条记录吗？',
            success: (res) => {
                if (res.confirm) {
                    this.storage.deleteTransaction(id);
                    Taro.showToast({ title: '已删除', icon: 'success' });
                    this.loadData();
                }
            }
        });
    }

    render() {
        const { transactions, categories, income, expense, balance, syncing, viewMode } = this.state;

        return (
            <View className='index'>
                {/* Header with Sync */}
                <View className='header'>
                    <Text className='title'>记账本</Text>
                    <View className='actions'>
                        <View className='action-btn' onClick={this.handleSync}>
                            <Text className='icon'>{syncing ? '⟳' : '↻'}</Text>
                        </View>
                    </View>
                </View>

                {/* Summary Card */}
                <View className='summary-card'>
                    <View className='range-selector'>
                        <View className={`range-item ${viewMode === 'day' ? 'active' : ''}`} onClick={() => this.handleRangeChange('day')}>今天</View>
                        <View className={`range-item ${viewMode === 'week' ? 'active' : ''}`} onClick={() => this.handleRangeChange('week')}>本周</View>
                        <View className={`range-item ${viewMode === 'month' ? 'active' : ''}`} onClick={() => this.handleRangeChange('month')}>本月</View>
                    </View>
                    <Text className='balance-label'>结余</Text>
                    <Text className='balance-amount'>¥{balance.toFixed(2)}</Text>
                    <View className='stats-row'>
                        <View className='stat-item'>
                            <Text className='label'>收入</Text>
                            <Text className='amount'>¥{income.toFixed(2)}</Text>
                        </View>
                        <View className='stat-item'>
                            <Text className='label'>支出</Text>
                            <Text className='amount'>¥{expense.toFixed(2)}</Text>
                        </View>
                    </View>
                </View>

                {/* Transaction List */}
                <ScrollView className='content' scrollY>
                    <TransactionList
                        transactions={transactions}
                        categories={categories}
                        onEdit={this.handleEdit}
                        onDelete={this.handleDelete}
                    />
                </ScrollView>

                {/* Floating Add Button */}
                <View className='add-btn' onClick={this.handleAdd}>
                    <Text className='icon'>+</Text>
                </View>
            </View>
        )
    }
}
