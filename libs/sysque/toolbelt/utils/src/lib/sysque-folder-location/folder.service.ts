/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class FolderService {
    setFolderChange(value: string) {
        localStorage.setItem('folderChange', value);
    }

    getFolderChange(): string {
        return localStorage.getItem('folderChange') || '';
    }
}