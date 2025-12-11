import Taro from '@tarojs/taro';
import React, { useEffect, useRef } from 'react';
import { View, Canvas, Text } from '@tarojs/components';
import './index.scss';

interface Props {
    option: any;
    height?: number;
    canvasId?: string;
}

const Chart: React.FC<Props> = ({ option, height = 300, canvasId = 'chart-canvas' }) => {
    const chartRef = useRef<any>(null);
    const canvasIdRef = useRef(`${canvasId}-${Math.random().toString(36).slice(2, 9)}`);

    useEffect(() => {
        if (process.env.TARO_ENV === 'h5') {
            // For H5, use echarts with SVG renderer
            const echarts = require('echarts/core');
            const { SVGRenderer } = require('echarts/renderers');
            const { PieChart, BarChart } = require('echarts/charts');
            const { GridComponent, TooltipComponent } = require('echarts/components');

            echarts.use([SVGRenderer, PieChart, BarChart, GridComponent, TooltipComponent]);

            const timer = setTimeout(() => {
                const container = document.getElementById(canvasIdRef.current);
                if (container) {
                    if (chartRef.current) {
                        chartRef.current.dispose();
                    }
                    chartRef.current = echarts.init(container, undefined, { renderer: 'svg' });
                    chartRef.current.setOption(option);
                }
            }, 100);

            return () => {
                clearTimeout(timer);
                if (chartRef.current) {
                    chartRef.current.dispose();
                    chartRef.current = null;
                }
            };
        }
    }, [option]);

    // Render simple HTML/CSS charts for mini-programs
    const renderMiniProgramChart = () => {
        if (!option.series || !option.series[0]) return null;

        const series = option.series[0];

        if (series.type === 'pie') {
            // Simple pie chart using CSS
            const data = series.data.filter((item: any) => item.value > 0);
            const total = data.reduce((sum: number, item: any) => sum + item.value, 0);

            return (
                <View className='simple-pie-chart'>
                    {data.map((item: any, index: number) => (
                        <View key={index} className='legend-item'>
                            <View className='color-box' style={{ backgroundColor: item.itemStyle?.color || '#1890ff' }} />
                            <Text className='legend-text'>{item.name}: ¥{item.value.toFixed(0)}</Text>
                            <Text className='legend-percent'>({((item.value / total) * 100).toFixed(1)}%)</Text>
                        </View>
                    ))}
                </View>
            );
        } else if (series.type === 'bar') {
            // Simple bar chart using CSS
            const labels = option.xAxis[0].data;
            const values = series.data;
            const maxValue = Math.max(...values, 1);

            return (
                <View className='simple-bar-chart'>
                    {values.map((value: number, index: number) => {
                        const heightPercent = (value / maxValue) * 100;
                        const showLabel = labels.length > 20
                            ? index % 5 === 0 || index === labels.length - 1
                            : labels.length > 10
                                ? index % 2 === 0 || index === labels.length - 1
                                : true;

                        return (
                            <View key={index} className='bar-item'>
                                {value > 0 && <Text className='bar-value'>{value.toFixed(1)}</Text>}
                                <View className='bar-wrapper'>
                                    <View
                                        className='bar'
                                        style={{ height: `${heightPercent}%`, backgroundColor: '#2196F3' }}
                                    />
                                </View>
                                {showLabel && <Text className='bar-label'>{labels[index]}</Text>}
                            </View>
                        );
                    })}
                </View>
            );
        }

        return null;
    };

    if (process.env.TARO_ENV === 'h5') {
        return (
            <div
                id={canvasIdRef.current}
                className='chart-container'
                style={{ width: '100%', height: `${height}px` }}
            />
        );
    }

    // For mini-programs, use simple CSS charts
    return (
        <View className='chart-wrapper' style={{ minHeight: `${height}px` }}>
            {renderMiniProgramChart()}
        </View>
    );
};

export default Chart;
