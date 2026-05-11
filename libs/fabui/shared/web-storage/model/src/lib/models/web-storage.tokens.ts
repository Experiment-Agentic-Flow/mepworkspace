import { InjectionToken } from '@angular/core';
import { WebStorageContext } from './web-storage.model';

export const WEB_STORAGE_SCOPE = new InjectionToken<WebStorageContext<unknown>[]>('WEB_STORAGE_SCOPE');
