import React, { Component, PropsWithChildren } from 'react'
import { View, Button, Input, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { StorageService, AppSettings } from '../../services/StorageService'
import './index.scss'

interface State extends AppSettings { }

export default class Settings extends Component<PropsWithChildren, State> {
    private storage: StorageService;

    constructor(props) {
        super(props);
        this.storage = StorageService.getInstance();
        const settings = this.storage.getSettings();
        this.state = {
            webdavUrl: settings?.webdavUrl || '',
            username: settings?.username || '',
            password: settings?.password || ''
        };
    }

    handleSave = () => {
        const { webdavUrl, username, password } = this.state;
        this.storage.saveSettings({ webdavUrl, username, password });
        Taro.showToast({ title: '已保存', icon: 'success' });
    }

    handleSync = async () => {
        Taro.showLoading({ title: '同步中...' });
        try {
            await this.storage.sync();
            Taro.hideLoading();
            Taro.showToast({ title: '同步成功', icon: 'success' });
        } catch (error) {
            Taro.hideLoading();
            console.error('Sync failed:', error);
            Taro.showToast({
                title: error.message || '同步失败',
                icon: 'none',
                duration: 2000
            });
        }
    }

    handleClearData = () => {
        Taro.showModal({
            title: 'Clear Data',
            content: 'Are you sure you want to clear all data? This cannot be undone.',
            success: (res) => {
                if (res.confirm) {
                    this.storage.clearData();
                    Taro.showToast({ title: 'Data Cleared', icon: 'success' });
                }
            }
        });
    }

    render() {
        const { webdavUrl, username, password } = this.state;

        return (
            <View className='settings-page'>
                <View className='section'>
                    <View className='section-title'>WebDAV 同步</View>
                    <View className='form-item'>
                        <Text className='label'>服务器地址</Text>
                        <Input
                            className='input'
                            placeholder='https://dav.jianguoyun.com/dav/'
                            value={webdavUrl}
                            onInput={e => this.setState({ webdavUrl: e.detail.value })}
                        />
                    </View>
                    <View className='form-item'>
                        <Text className='label'>用户名</Text>
                        <Input
                            className='input'
                            placeholder='邮箱地址'
                            value={username}
                            onInput={e => this.setState({ username: e.detail.value })}
                        />
                    </View>
                    <View className='form-item'>
                        <Text className='label'>密码</Text>
                        <Input
                            className='input'
                            password
                            placeholder='应用密码'
                            value={password}
                            onInput={e => this.setState({ password: e.detail.value })}
                        />
                    </View>
                </View>

                <Button className='save-btn' onClick={this.handleSave}>保存设置</Button>

                <View className='section'>
                    <View className='section-title'>同步</View>
                    <View className='action-item' onClick={this.handleSync}>
                        <Text>立即同步</Text>
                        <Text>{'>'}</Text>
                    </View>
                </View>

                <View className='section'>
                    <View className='section-title'>数据管理</View>
                    <View className='action-item danger' onClick={this.handleClearData}>
                        <Text>清空所有数据</Text>
                        <Text>{'>'}</Text>
                    </View>
                </View>

                <View className='section'>
                    <View className='section-title'>关于</View>
                    <View className='action-item'>
                        <Text>版本</Text>
                        <Text>1.0.0</Text>
                    </View>
                </View>
            </View>
        )
    }
}
