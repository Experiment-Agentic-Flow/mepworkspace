import { Inject, Injectable } from '@angular/core';
import { IAssetManager, TopazItem } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';
import { from, Observable, of } from 'rxjs';

import { AssetManagerConfig } from '../config/assetmanager-config.service';

@Injectable({
  providedIn: 'root',
})
export class AssetManagerService {
  constructor(@Inject(AssetManagerConfig) private assetManager: IAssetManager) {}

  createAssembly() {
    return from(this.assetManager.createAssembly());
  }

  addItem(topazItem: TopazItem, item: any, metadata?: Map<string, string> | undefined) {
    this.assetManager.addItem(topazItem, metadata);
    return of(item);
  }

  deleteItem(id: string): Observable<boolean> {
    return of(this.assetManager.deleteItem(id));
  }

  getItems() {
    return of(this.assetManager.getItems());
  }

  getAssembly(name: string) {
    return of(this.assetManager.getCurrentAssemblyFromInMemoryDB(name, 'userName'));
  }

  saveAssembly(name: string, folderPath: string, userName: string, accessToken: string) {
    return from(this.assetManager.saveAssembly(name, folderPath, userName, accessToken));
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
