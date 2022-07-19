import { Inject, Injectable } from '@angular/core';
import { IAssetManager } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';
import { of } from 'rxjs';

import { AssetManagerConfig } from '../config/assetmanager-config.service';

@Injectable({
  providedIn: 'root',
})
export class AssetManagerService {
  constructor(@Inject(AssetManagerConfig) private assetManager: IAssetManager) {}

  getItems() {
    return of(this.assetManager.getItems());
  }

  getAssembly(name: string) {
    return of(this.assetManager.getAssembly('assemblyName', 'userName'));
  }

  async init() {
    await this.assetManager.init();
  }

  addItem(
    topazItem: {
      binaryUrl: string;
      id: string;
      name: string;
      owner: string;
      creationDate: Date;
    },
    item: any,
    metadata?: Map<string, string> | undefined
  ) {
    this.assetManager.addItem(topazItem, metadata);
    return of(item);
  }

  getViewer() {
    return this.assetManager.initWeb3d();
  }

  async fitGridToView() {
    await this.assetManager.fitGridToView();
  }
}
