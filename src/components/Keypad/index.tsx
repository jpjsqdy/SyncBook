import React from 'react';
import { View, Text } from '@tarojs/components';
import './index.scss';

interface Props {
    onPress: (key: string) => void;
    onDelete: () => void;
    onConfirm: () => void;
}

const Keypad: React.FC<Props> = ({ onPress, onDelete, onConfirm }) => {
    const keys = ['7', '8', '9', 'date', '4', '5', '6', '+', '1', '2', '3', '-', '.', '0', 'DEL', 'OK'];

    const handlePress = (key: string) => {
        if (key === 'DEL') {
            onDelete();
        } else if (key === 'OK') {
            onConfirm();
        } else {
            onPress(key);
        }
    };

    return (
        <View className='keypad'>
            <View className='key' onClick={() => handlePress('7')}>7</View>
            <View className='key' onClick={() => handlePress('8')}>8</View>
            <View className='key' onClick={() => handlePress('9')}>9</View>
            <View className='key date' onClick={() => handlePress('date')}>📅</View>

            <View className='key' onClick={() => handlePress('4')}>4</View>
            <View className='key' onClick={() => handlePress('5')}>5</View>
            <View className='key' onClick={() => handlePress('6')}>6</View>
            <View className='key' onClick={() => handlePress('+')}>+</View>

            <View className='key' onClick={() => handlePress('1')}>1</View>
            <View className='key' onClick={() => handlePress('2')}>2</View>
            <View className='key' onClick={() => handlePress('3')}>3</View>
            <View className='key' onClick={() => handlePress('-')}>-</View>

            <View className='key' onClick={() => handlePress('.')}>.</View>
            <View className='key' onClick={() => handlePress('0')}>0</View>
            <View className='key delete' onClick={() => handlePress('DEL')}>⌫</View>
            <View className='key confirm' onClick={() => handlePress('OK')}>OK</View>
        </View>
    );
};

export default Keypad;
