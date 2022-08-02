import { Inject, Injectable } from '@angular/core';
import { IAssetManager, TopazItem } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';
import { from, of } from 'rxjs';

import { AssetManagerConfig } from '../config/assetmanager-config.service';

@Injectable({
  providedIn: 'root',
})
export class AssetManagerService {
  constructor(@Inject(AssetManagerConfig) private assetManager: IAssetManager) {}

  async createAssembly() {
    await this.assetManager.createAssembly();
  }

  addItem(topazItem: TopazItem, item: any, metadata?: Map<string, string> | undefined) {
    this.assetManager.addItem(topazItem, metadata);
    return of(item);
  }

  deleteItem(id: string) {
    return of(this.assetManager.deleteItem(id));
  }

  getItems() {
    return of(this.assetManager.getItems());
  }

  getAssembly(name: string) {
    return of(this.assetManager.getCurrentAssemblyFromInMemoryDB(name, 'userName'));
  }

  async saveAssembly(name: string, folderPath: string, userName: string, accessToken: string) {
    return await this.assetManager.saveAssembly(name, folderPath, userName, accessToken);
  }

  openAssembly(id: string, accessToken: string) {
    return from(this.assetManager.openAssembly(id, accessToken));
  }

  getViewer() {
    return this.assetManager.initWeb3d();
  }

  async fitGridToView() {
    await this.assetManager.fitGridToView();
  }
}
