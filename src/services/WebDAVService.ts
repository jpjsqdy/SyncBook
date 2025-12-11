import Taro from '@tarojs/taro';


export class WebDAVService {
    private url: string;
    private authHeader: string;

    constructor(url: string = '', username: string = '', password: string = '') {
        this.url = url.endsWith('/') ? url : `${url}/`;
        // Basic Auth
        const token = this.base64Encode(`${username}:${password}`);
        this.authHeader = `Basic ${token}`;
    }

    private base64Encode(str: string): string {
        // Simple base64 encoder for ASCII strings
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
        let output = '';
        for (let i = 0, len = str.length; i < len; i += 3) {
            const a = str.charCodeAt(i);
            const b = str.charCodeAt(i + 1);
            const c = str.charCodeAt(i + 2);
            const result = (a << 16) | (b << 8) | c;
            output += chars.charAt((result >> 18) & 63) +
                chars.charAt((result >> 12) & 63) +
                (Number.isNaN(b) ? '=' : chars.charAt((result >> 6) & 63)) +
                (Number.isNaN(c) ? '=' : chars.charAt(result & 63));
        }
        return output;
    }

    private getHeaders() {
        return {
            'Authorization': this.authHeader,
            'Content-Type': 'application/json',
        };
    }

    async checkConnection(): Promise<boolean> {
        try {
            // Try to list the root directory or a specific file
            const res = await Taro.request({
                url: this.url,
                method: 'OPTIONS', // Or PROPFIND if supported
                header: this.getHeaders(),
            });
            return res.statusCode >= 200 && res.statusCode < 300;
        } catch (error) {
            console.error('WebDAV check connection failed:', error);
            return false;
        }
    }

    async getFile(filename: string): Promise<any | null> {
        try {
            const res = await Taro.request({
                url: `${this.url}${filename}`,
                method: 'GET',
                header: this.getHeaders(),
            });

            if (res.statusCode === 200) {
                return res.data;
            } else if (res.statusCode === 404) {
                return null; // File not found
            } else {
                throw new Error(`Failed to get file: ${res.statusCode}`);
            }
        } catch (error) {
            console.error('WebDAV get file failed:', error);
            throw error;
        }
    }

    async putFile(filename: string, data: any): Promise<void> {
        try {
            const res = await Taro.request({
                url: `${this.url}${filename}`,
                method: 'PUT',
                header: this.getHeaders(),
                data: JSON.stringify(data),
            });

            if (res.statusCode < 200 || res.statusCode >= 300) {
                throw new Error(`Failed to put file: ${res.statusCode}`);
            }
        } catch (error) {
            console.error('WebDAV put file failed:', error);
            throw error;
        }
    }
}
