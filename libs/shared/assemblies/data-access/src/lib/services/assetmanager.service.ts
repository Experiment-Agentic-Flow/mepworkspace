import { Inject, Injectable } from '@angular/core';
import { AssemblyItem } from '@hcworkspace/shared/assemblies/model';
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

  // the subscribe should be done after createAssembly or openAssembly
  subscribeItemInserted() {
    this.assetManager.subscribeItemInserted((item) => {
      console.log(item);
    });
  }

  // the subscribe should be done after createAssembly or openAssembly
  subscribeItemDeleted() {
    this.assetManager.subscribeItemDeleted((id) => {
      console.log(id);
    });
  }

  addItem(topazItem: TopazItem, item: AssemblyItem, metadata?: Map<string, string> | undefined) {
    this.assetManager.addItem(topazItem, metadata);
    //get the item id from subscribing
    const id = '';
    const assemblyItem = { ...item, id }; //workaround to have in assemblyItem the correct id. This part will be completely changed after npm update
    return of(assemblyItem);
  }

  deleteItem(id: string): Observable<boolean> {
    this.assetManager.deleteItem(id).then((value) => {
      return of(value);
    });
    return of(false);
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

  //clears the database and stops the notifications
  clearInMemoryDatabase() {
    this.assetManager.clearInMemoryDatabase();
  }
}
