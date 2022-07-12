import { Inject, Injectable } from '@angular/core';
import { IAssetManager } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';

import { AssetManagerConfig } from '../config/assetmanager-config.service';

@Injectable({
  providedIn: 'root',
})
export class AssetManagerService {
  constructor(@Inject(AssetManagerConfig) private assetManager: IAssetManager) {}

  getViewer() {
    return this.assetManager.initWeb3d();
  }

  async showGrid() {
    await this.assetManager.showGrid();
  }

  // addItem(topazItem: {
  //   binaryUrl: string;
  //   id: string;
  //   name: string;
  //   owner: string;
  //   creationDate: Date;
  // }, metadata?: Map<string, string> | undefined) {
  //   this.assetManager.addItem(topazItem, metadata);
  // }

  // createAssembly(name: string) {
  //   this.assetManager.createAssembly(name);
  // }

  // updateAssemblyName(name: string) {
  //   this.assetManager.updateAssemblyName(name);
  // }
}
