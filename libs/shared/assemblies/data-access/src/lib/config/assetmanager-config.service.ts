import { InjectionToken } from '@angular/core';
import { IAssetManager } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';

/**
 * This is not a real service, but it looks like it from the outside.
 * It's just an InjectionTToken used to import the config object, provided from the outside
 */
export const AssetManagerConfig = new InjectionToken<IAssetManager>('AssetManager');
