import React from 'react';
import { View, Text, Navigator } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { Category } from '../../types/models';
import './index.scss';

interface Props {
    categories: Category[];
    selectedId: string;
    onSelect: (id: string) => void;
    onEdit?: (category: Category) => void;
    onDelete?: (id: string) => void;
}

const CategoryGrid: React.FC<Props> = ({ categories, selectedId, onSelect, onEdit, onDelete }) => {
    const handleLongPress = (category: Category) => {
        Taro.showActionSheet({
            itemList: ['编辑分类', '删除分类'],
            success: (res) => {
                if (res.tapIndex === 0) {
                    // Edit
                    if (onEdit) {
                        onEdit(category);
                    }
                } else if (res.tapIndex === 1) {
                    // Delete
                    Taro.showModal({
                        title: '确认删除',
                        content: `确定要删除"${category.name}"分类吗？`,
                        success: (modalRes) => {
                            if (modalRes.confirm && onDelete) {
                                onDelete(category.id);
                            }
                        }
                    });
                }
            }
        });
    };

    return (
        <View className='category-grid'>
            {categories.map(category => (
                <View
                    key={category.id}
                    className='category-item'
                    onClick={() => onSelect(category.id)}
                    onLongPress={() => handleLongPress(category)}
                >
                    <View
                        className={`icon-wrapper ${selectedId === category.id ? 'selected' : ''}`}
                        style={{ backgroundColor: category.color }}
                    >
                        <Text>{category.name[0]}</Text>
                    </View>
                    <Text className={`name ${selectedId === category.id ? 'selected' : ''}`}>
                        {category.name}
                    </Text>
                </View>
            ))}
            <View className='category-item'>
                <Navigator url='/pages/category-add/index' className='icon-wrapper add-btn'>
                    <Text>+</Text>
                </Navigator>
                <Text className='name'>添加</Text>
            </View>
        </View>
    );
};

export default CategoryGrid;
