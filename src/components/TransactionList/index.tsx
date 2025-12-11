import React from 'react';
import { View, Text } from '@tarojs/components';
import { Transaction, Category } from '../../types/models';
import './index.scss';

interface Props {
    transactions: Transaction[];
    categories: Category[];
    onEdit?: (transaction: Transaction) => void;
    onDelete?: (id: string) => void;
}

const TransactionList: React.FC<Props> = ({ transactions, categories, onEdit, onDelete }) => {
    const getCategory = (id: string) => categories.find(c => c.id === id);

    // Group transactions by date
    const grouped = transactions.reduce((acc, t) => {
        const date = t.date.split('T')[0];
        if (!acc[date]) acc[date] = [];
        acc[date].push(t);
        return acc;
    }, {} as Record<string, Transaction[]>);

    const sortedDates = Object.keys(grouped).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    const handleDelete = (e: any, id: string) => {
        e.stopPropagation();
        onDelete?.(id);
    };

    return (
        <View className='transaction-list'>
            {sortedDates.map(date => (
                <View key={date} className='date-group'>
                    <View className='date-header'>
                        <Text>{date}</Text>
                    </View>
                    {grouped[date].map(t => {
                        const category = getCategory(t.categoryId);
                        return (
                            <View key={t.id} className='transaction-item' onClick={() => onEdit?.(t)}>
                                <View className='icon' style={{ backgroundColor: category?.color || '#ccc' }}>
                                    {/* Placeholder for icon */}
                                    <Text>{category?.name[0]}</Text>
                                </View>
                                <View className='info'>
                                    <Text className='category'>{category?.name || 'Unknown'}</Text>
                                    {t.note && <Text className='note'>{t.note}</Text>}
                                </View>
                                <Text className={`amount ${t.type}`}>
                                    {t.type === 'expense' ? '-' : '+'}{t.amount.toFixed(2)}
                                </Text>
                                <View className='delete-btn' onClick={(e) => handleDelete(e, t.id)}>
                                    <Text className='icon'>🗑</Text>
                                </View>
                            </View>
                        );
                    })}
                </View>
            ))}
        </View>
    );
};

export default TransactionList;
