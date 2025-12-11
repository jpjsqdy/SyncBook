import React, { Component, PropsWithChildren } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import { StorageService } from '../../services/StorageService'
import Chart from '../../components/Chart'
import { Transaction, Category } from '../../types/models'
import {
    ViewMode, getStartOfDay, getEndOfDay, getStartOfWeek, getEndOfWeek,
    getStartOfMonth, getEndOfMonth, getStartOfYear, getEndOfYear,
    addDays, addMonths, addYears, formatDateLabel
} from '../../utils/dateUtils'
import './index.scss'

interface State {
    type: 'expense' | 'income';
    viewMode: ViewMode;
    currentDate: Date;
    transactions: Transaction[];
    categories: Category[];
}

export default class Stats extends Component<PropsWithChildren, State> {
    private storage: StorageService;

    constructor(props) {
        super(props);
        this.storage = StorageService.getInstance();
        this.state = {
            type: 'expense',
            viewMode: 'month',
            currentDate: new Date(),
            transactions: [],
            categories: []
        };
    }

    componentDidShow() {
        this.loadData();
    }

    loadData() {
        this.setState({
            transactions: this.storage.getTransactions(),
            categories: this.storage.getCategories()
        });
    }

    handleModeChange = (mode: ViewMode) => {
        this.setState({ viewMode: mode, currentDate: new Date() });
    }

    handlePrev = () => {
        const { viewMode, currentDate } = this.state;
        let newDate: Date;
        switch (viewMode) {
            case 'day': newDate = addDays(currentDate, -1); break;
            case 'week': newDate = addDays(currentDate, -7); break;
            case 'month': newDate = addMonths(currentDate, -1); break;
            case 'year': newDate = addYears(currentDate, -1); break;
        }
        this.setState({ currentDate: newDate });
    }

    handleNext = () => {
        const { viewMode, currentDate } = this.state;
        let newDate: Date;
        switch (viewMode) {
            case 'day': newDate = addDays(currentDate, 1); break;
            case 'week': newDate = addDays(currentDate, 7); break;
            case 'month': newDate = addMonths(currentDate, 1); break;
            case 'year': newDate = addYears(currentDate, 1); break;
        }
        this.setState({ currentDate: newDate });
    }

    getFilteredTransactions() {
        const { transactions, type, viewMode, currentDate } = this.state;
        let start: Date, end: Date;

        switch (viewMode) {
            case 'day':
                start = getStartOfDay(currentDate);
                end = getEndOfDay(currentDate);
                break;
            case 'week':
                start = getStartOfWeek(currentDate);
                end = getEndOfWeek(currentDate);
                break;
            case 'month':
                start = getStartOfMonth(currentDate);
                end = getEndOfMonth(currentDate);
                break;
            case 'year':
                start = getStartOfYear(currentDate);
                end = getEndOfYear(currentDate);
                break;
        }

        return transactions.filter(t => {
            // Parse date string (YYYY-MM-DD) as local time
            // Replacing '-' with '/' ensures local time parsing in most browsers/environments including iOS
            const tDate = new Date(t.date.replace(/-/g, '/'));
            return t.type === type && tDate >= start && tDate <= end;
        });
    }

    getPieChartOption(filtered: Transaction[]) {
        const { categories, type } = this.state;

        const data = categories
            .filter(c => c.type === type)
            .map(c => {
                const value = filtered
                    .filter(t => t.categoryId === c.id)
                    .reduce((sum, t) => sum + t.amount, 0);
                return { value, name: c.name, itemStyle: { color: c.color } };
            })
            .filter(d => d.value > 0);

        return {
            backgroundColor: '#fafafa',
            tooltip: {
                trigger: 'item',
                formatter: '{b}: {c} ({d}%)'
            },
            series: [
                {
                    name: 'Category',
                    type: 'pie',
                    radius: ['40%', '70%'],
                    avoidLabelOverlap: false,
                    itemStyle: {
                        borderRadius: 10,
                        borderColor: '#fff',
                        borderWidth: 2
                    },
                    label: {
                        show: false,
                        position: 'center',
                        color: '#333'
                    },
                    emphasis: {
                        label: {
                            show: true,
                            fontSize: '20',
                            fontWeight: 'bold',
                            color: '#333'
                        }
                    },
                    labelLine: {
                        show: false
                    },
                    data
                }
            ]
        };
    }

    getBarChartOption(filtered: Transaction[]) {
        const { viewMode, currentDate } = this.state;
        let labels: string[] = [];
        let data: number[] = [];

        if (viewMode === 'day') {
            labels = Array.from({ length: 24 }, (_, i) => `${i}点`);
            data = new Array(24).fill(0);
            filtered.forEach(t => {
                const h = new Date(t.date.replace(/-/g, '/')).getHours();
                data[h] += t.amount;
            });
        } else if (viewMode === 'week') {
            labels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
            data = new Array(7).fill(0);
            filtered.forEach(t => {
                let day = new Date(t.date.replace(/-/g, '/')).getDay(); // 0 is Sunday
                day = day === 0 ? 6 : day - 1; // Convert to 0=Mon, 6=Sun
                data[day] += t.amount;
            });
        } else if (viewMode === 'month') {
            const daysInMonth = getEndOfMonth(currentDate).getDate();
            labels = Array.from({ length: daysInMonth }, (_, i) => `${i + 1}`);
            data = new Array(daysInMonth).fill(0);
            filtered.forEach(t => {
                const d = new Date(t.date.replace(/-/g, '/')).getDate();
                data[d - 1] += t.amount;
            });
        } else if (viewMode === 'year') {
            labels = Array.from({ length: 12 }, (_, i) => `${i + 1}月`);
            data = new Array(12).fill(0);
            filtered.forEach(t => {
                const m = new Date(t.date.replace(/-/g, '/')).getMonth();
                data[m] += t.amount;
            });
        }

        return {
            backgroundColor: '#fafafa',
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'shadow' }
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                containLabel: true
            },
            xAxis: [
                {
                    type: 'category',
                    data: labels,
                    axisTick: { alignWithLabel: true },
                    axisLabel: { color: '#666' }
                }
            ],
            yAxis: [
                {
                    type: 'value',
                    axisLabel: { color: '#666' }
                }
            ],
            series: [
                {
                    name: 'Amount',
                    type: 'bar',
                    barWidth: '60%',
                    data: data,
                    itemStyle: {
                        color: '#2196F3'
                    }
                }
            ]
        };
    }

    render() {
        const { type, viewMode, currentDate } = this.state;
        const filtered = this.getFilteredTransactions();
        const total = filtered.reduce((sum, t) => sum + t.amount, 0);

        return (
            <ScrollView className='stats-page' scrollY>
                <View className='header'>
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

                    <View className='mode-switcher'>
                        {(['day', 'week', 'month', 'year'] as ViewMode[]).map(mode => (
                            <View
                                key={mode}
                                className={`mode-btn ${viewMode === mode ? 'active' : ''}`}
                                onClick={() => this.handleModeChange(mode)}
                            >
                                {mode === 'day' && '日'}
                                {mode === 'week' && '周'}
                                {mode === 'month' && '月'}
                                {mode === 'year' && '年'}
                            </View>
                        ))}
                    </View>

                    <View className='date-navigator'>
                        <View className='nav-btn' onClick={this.handlePrev}>{'<'}</View>
                        <Text className='date-label'>{formatDateLabel(currentDate, viewMode)}</Text>
                        <View className='nav-btn' onClick={this.handleNext}>{'>'}</View>
                    </View>
                </View>

                <View className='summary-card'>
                    <Text className='label'>共{type === 'expense' ? '支出' : '收入'}</Text>
                    <Text className='amount'>¥{total.toFixed(2)}</Text>
                </View>

                <View className='chart-section'>
                    <Text className='section-title'>趋势</Text>
                    <View className='chart-container'>
                        <Chart option={this.getBarChartOption(filtered)} canvasId='trend-chart' />
                    </View>
                </View>

                <View className='chart-section'>
                    <Text className='section-title'>分类占比</Text>
                    <View className='chart-container'>
                        <Chart option={this.getPieChartOption(filtered)} canvasId='category-chart' />
                    </View>
                </View>
            </ScrollView>
        )
    }
}
