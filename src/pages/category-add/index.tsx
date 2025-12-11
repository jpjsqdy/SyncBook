import React, { Component } from 'react'
import { View, Text, Input } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { StorageService } from '../../services/StorageService'
import { TransactionType } from '../../types/models'
import './index.scss'

interface State {
    name: string;
    type: TransactionType;
    color: string;
    editingId: string | null;
    showCustomColor: boolean;
    customColorInput: string;
}

const COLORS = [
    '#FF5722', '#2196F3', '#E91E63', '#9C27B0', '#4CAF50',
    '#FFC107', '#00BCD4', '#795548', '#607D8B', '#3F51B5',
    '#FF6B9D', '#20E3B2', '#FFAB40', '#B388FF', '#64B5F6',
    '#4DD0E1', '#AED581', '#FFD54F', '#FF8A65', '#90CAF9'
];

export default class CategoryAdd extends Component<{}, State> {
    private storage: StorageService;

    constructor(props) {
        super(props);
        this.storage = StorageService.getInstance();
        this.state = {
            name: '',
            type: 'expense',
            color: COLORS[0],
            editingId: null,
            showCustomColor: false,
            customColorInput: ''
        };
    }

    componentDidShow() {
        // Check if editing existing category
        const instance = Taro.getCurrentInstance();
        const params = instance.router?.params;

        if (params?.id) {
            this.setState({
                editingId: params.id,
                name: decodeURIComponent(params.name || ''),
                color: decodeURIComponent(params.color || COLORS[0]),
                type: (params.type as TransactionType) || 'expense'
            });
        }
    }

    handleCustomColorInput = (value: string) => {
        this.setState({ customColorInput: value });
    }

    handleApplyCustomColor = () => {
        const { customColorInput } = this.state;
        // Validate hex color format
        const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

        if (hexColorRegex.test(customColorInput)) {
            this.setState({
                color: customColorInput.toUpperCase(),
                showCustomColor: false,
                customColorInput: ''
            });
            Taro.showToast({ title: '颜色已应用', icon: 'success' });
        } else {
            Taro.showToast({
                title: '请输入有效的颜色代码（如 #FF5722）',
                icon: 'none',
                duration: 2000
            });
        }
    }

    handleSave = () => {
        const { name, type, color, editingId } = this.state;

        if (!name.trim()) {
            Taro.showToast({ title: '请输入分类名称', icon: 'none' });
            return;
        }

        if (editingId) {
            // Update existing category
            this.storage.updateCategory({
                id: editingId,
                name: name.trim(),
                type,
                color,
                icon: name.trim()[0],
                isCustom: true
            });
            Taro.showToast({ title: '已更新', icon: 'success' });
        } else {
            // Add new category
            this.storage.addCategory({
                id: Date.now().toString(),
                name: name.trim(),
                type,
                color,
                icon: name.trim()[0],
                isCustom: true
            });
            Taro.showToast({ title: '已添加', icon: 'success' });
        }

        Taro.navigateBack();
    }

    render() {
        const { name, type, color, showCustomColor, customColorInput } = this.state;

        return (
            <View className='category-add-page'>
                <View className='form-group'>
                    <Text className='label'>类型</Text>
                    <View className='type-switcher'>
                        <View
                            className={`type-btn ${type === 'expense' ? 'active' : ''}`}
                            onClick={() => this.setState({ type: 'expense' })}
                        >
                            支出
                        </View>
                        <View
                            className={`type-btn ${type === 'income' ? 'active' : ''}`}
                            onClick={() => this.setState({ type: 'income' })}
                        >
                            收入
                        </View>
                    </View>
                </View>

                <View className='form-group'>
                    <Text className='label'>名称</Text>
                    <Input
                        className='input'
                        placeholder='请输入分类名称'
                        value={name}
                        onInput={e => {
                            const value = (e as any).detail?.value || (e as any).target?.value || '';
                            this.setState({ name: value });
                        }}
                        maxlength={50}
                    />
                </View>

                <View className='form-group'>
                    <Text className='label'>颜色</Text>
                    <View className='color-grid'>
                        {COLORS.map(c => (
                            <View
                                key={c}
                                className={`color-item ${color === c ? 'selected' : ''}`}
                                style={{ backgroundColor: c }}
                                onClick={() => this.setState({ color: c, showCustomColor: false })}
                            >
                                {color === c && <Text className='check'>✓</Text>}
                            </View>
                        ))}
                        <View
                            className={`color-item custom-btn ${showCustomColor ? 'selected' : ''}`}
                            onClick={() => this.setState({ showCustomColor: !showCustomColor })}
                        >
                            <Text className='custom-text'>自定义</Text>
                        </View>
                    </View>
                    {showCustomColor && (
                        <View className='custom-color-section'>
                            <Input
                                className='custom-color-input'
                                placeholder='输入颜色代码 (如 #FF5722)'
                                value={customColorInput}
                                onInput={e => {
                                    const value = (e as any).detail?.value || (e as any).target?.value || '';
                                    this.handleCustomColorInput(value);
                                }}
                                maxlength={7}
                            />
                            <View className='apply-btn' onClick={this.handleApplyCustomColor}>
                                应用
                            </View>
                        </View>
                    )}
                </View>

                <View className='preview-section'>
                    <View className='preview-icon' style={{ backgroundColor: color }}>
                        <Text>{name[0] || '?'}</Text>
                    </View>
                    <Text className='preview-name'>{name || '分类名称'}</Text>
                </View>

                <View className='footer'>
                    <View className='save-btn' onClick={this.handleSave}>
                        保存
                    </View>
                </View>
            </View>
        )
    }
}
