import { WebDAVService } from './WebDAVService';
import { StorageService, AppSettings } from './StorageService';
import { AppData } from '../types';

const REMOTE_FILENAME = 'expense_data.json';

export class SyncEngine {
    private webdav: WebDAVService | null = null;

    constructor() {
        const settings = StorageService.getSettings();
        if (settings) {
            this.initWebDAV(settings);
        }
    }

    initWebDAV(settings: AppSettings) {
        this.webdav = new WebDAVService(settings.webdavUrl, settings.username, settings.password);
    }

    async sync(): Promise<void> {
        if (!this.webdav) {
            throw new Error('WebDAV not configured');
        }

        // 1. Load local data
        const localData = StorageService.getData();

        // 2. Download remote data
        let remoteData: AppData | null = null;
        try {
            remoteData = await this.webdav.getFile(REMOTE_FILENAME);
        } catch (e) {
            console.log('Remote file not found or error, assuming empty or init', e);
        }

        // 3. Merge
        const mergedData = this.mergeData(localData, remoteData);

        // 4. Save merged data locally
        StorageService.saveData(mergedData);

        // 5. Upload merged data if changed or if remote was older
        // Simple strategy: always upload if we have data and it's newer or different
        // For now, just upload the merged result
        await this.webdav.putFile(REMOTE_FILENAME, mergedData);
    }

    private mergeData(local: AppData, remote: AppData | null): AppData {
        if (!remote) {
            return local;
        }

        // Simple Last Write Wins based on lastModified timestamp of the whole file
        // Ideally we should merge items by ID, but for simplicity:
        if (local.lastModified > remote.lastModified) {
            return local;
        } else {
            return remote;
        }

        // TODO: Implement item-level merge for better conflict resolution
        // For this MVP, we assume single user usage or simple file overwrite based on timestamp
    }
}
