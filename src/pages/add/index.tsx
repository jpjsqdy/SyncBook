import React, { Component, PropsWithChildren } from 'react'
import { View, Text, Input, Picker, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { StorageService } from '../../services/StorageService'
import { Category, TransactionType } from '../../types/models'
import Keypad from '../../components/Keypad'
import CategoryGrid from '../../components/CategoryGrid'
import './index.scss'

interface State {
    amount: string;
    categoryId: string;
    date: string;
    note: string;
    type: TransactionType;
    categories: Category[];
    editingId: string | null;
}

export default class Add extends Component<PropsWithChildren, State> {
    private storage: StorageService;

    constructor(props) {
        super(props);
        const today = new Date().toISOString().split('T')[0];
        this.storage = StorageService.getInstance();
        this.state = {
            amount: '0',
            categoryId: '',
            date: today,
            note: '',
            type: 'expense',
            categories: [],
            editingId: null
        };
    }

    componentDidShow() {
        this.loadCategories();
        // Check if editing existing transaction
        const instance = Taro.getCurrentInstance();
        const id = instance.router?.params?.id;
        if (id) {
            const transaction = this.storage.getTransactions().find(t => t.id === id);
            if (transaction) {
                this.setState({
                    editingId: id,
                    amount: transaction.amount.toString(),
                    categoryId: transaction.categoryId,
                    date: transaction.date.split('T')[0],
                    note: transaction.note || '',
                    type: transaction.type
                });
            }
        }
    }

    loadCategories() {
        const allCategories = this.storage.getCategories();
        this.setState({ categories: allCategories });
        // Select first category of current type if none selected
        if (!this.state.categoryId) {
            const first = allCategories.find(c => c.type === this.state.type);
            if (first) {
                this.setState({ categoryId: first.id });
            }
        }
    }

    handleTypeChange = (type: TransactionType) => {
        this.setState({ type }, () => {
            // Auto select first category of new type
            const first = this.state.categories.find(c => c.type === type);
            if (first) {
                this.setState({ categoryId: first.id });
            }
        });
    }

    handleKeyPress = (key: string) => {
        const { amount } = this.state;
        if (key === 'date') {
            // Date picker is handled separately
            return;
        }

        if (amount === '0' && key !== '.') {
            this.setState({ amount: key });
        } else {
            // Prevent multiple decimals
            if (key === '.' && amount.includes('.')) return;
            // Limit decimal places
            if (amount.includes('.') && amount.split('.')[1].length >= 2) return;

            this.setState({ amount: amount + key });
        }
    }

    handleDelete = () => {
        const { amount } = this.state;
        if (amount.length <= 1) {
            this.setState({ amount: '0' });
        } else {
            this.setState({ amount: amount.slice(0, -1) });
        }
    }

    handleSave = () => {
        const { amount, categoryId, date, note, type, editingId } = this.state;
        const value = parseFloat(amount);

        if (value <= 0) {
            Taro.showToast({ title: '金额必须大于0', icon: 'none' });
            return;
        }

        if (!categoryId) {
            Taro.showToast({ title: '请选择分类', icon: 'none' });
            return;
        }

        if (editingId) {
            // Update existing transaction
            this.storage.updateTransaction({
                id: editingId,
                amount: value,
                type,
                categoryId,
                date,
                note,
                createdAt: 0, // Will be preserved by updateTransaction
                updatedAt: Date.now()
            });
        } else {
            // Add new transaction
            this.storage.addTransaction({
                id: Date.now().toString(),
                amount: value,
                type,
                categoryId,
                date,
                note,
                createdAt: Date.now(),
                updatedAt: Date.now()
            });
        }

        Taro.navigateBack();
    }

    handleEditCategory = (category: Category) => {
        // Navigate to category edit page
        Taro.navigateTo({
            url: `/pages/category-add/index?id=${category.id}&name=${encodeURIComponent(category.name)}&color=${encodeURIComponent(category.color)}&type=${category.type}`
        });
    }

    handleDeleteCategory = (id: string) => {
        this.storage.deleteCategory(id);
        this.loadCategories();
        Taro.showToast({ title: '已删除', icon: 'success' });
    }

    render() {
        const { amount, categoryId, date, note, type, categories } = this.state;
        const filteredCategories = categories.filter(c => c.type === type);

        return (
            <View className='add-page'>
                <View className='type-switcher'>
                    <View
                        className={`type-btn ${type === 'expense' ? 'active' : ''}`}
                        onClick={() => this.handleTypeChange('expense')}
                    >
                        支出
                    </View>
                    <View
                        className={`type-btn ${type === 'income' ? 'active' : ''}`}
                        onClick={() => this.handleTypeChange('income')}
                    >
                        收入
                    </View>
                </View>

                <View className='amount-display'>
                    <Text>¥{amount}</Text>
                </View>

                <View className='input-row'>
                    <Picker
                        mode='date'
                        value={date}
                        onChange={e => this.setState({ date: e.detail.value })}
                    >
                        <View className='date-picker'>{date}</View>
                    </Picker>
                    <Input
                        className='note-input'
                        placeholder='添加备注...'
                        value={note}
                        onInput={e => this.setState({ note: (e as any).detail?.value || (e as any).target?.value || '' })}
                    />
                </View>

                <ScrollView className='category-section' scrollY>
                    <CategoryGrid
                        categories={filteredCategories}
                        selectedId={categoryId}
                        onSelect={id => this.setState({ categoryId: id })}
                        onEdit={this.handleEditCategory}
                        onDelete={this.handleDeleteCategory}
                    />
                </ScrollView>

                <Keypad
                    onPress={this.handleKeyPress}
                    onDelete={this.handleDelete}
                    onConfirm={this.handleSave}
                />
            </View>
        )
    }
}
