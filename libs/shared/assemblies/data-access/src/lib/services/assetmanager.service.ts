import { Inject, Injectable } from '@angular/core';
import { Assembly, TopazItem } from '@hcworkspace/shared/assemblies/model';
import { AssemblyItemData, IAssetManager, Item } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';
import { Subject, from, Observable, of } from 'rxjs';

import { AssetManagerConfig } from '../config/assetmanager-config.service';

@Injectable({
  providedIn: 'root',
})
export class AssetManagerService {
  private addedItemSubject = new Subject<Item>();
  addedItem$ = this.addedItemSubject.asObservable();

  private deletedItemSubject = new Subject<string>();
  deletedItem$ = this.deletedItemSubject.asObservable();

  constructor(@Inject(AssetManagerConfig) private assetManager: IAssetManager) {}

  createAssembly() {
    return from(this.assetManager.createAssembly());
  }

  // the subscribe should be done after createAssembly or openAssembly
  subscribeItemInserted() {
    this.assetManager.subscribeItemInserted((item) => {
      this.addedItemSubject.next(item);
    });
  }

  // the subscribe should be done after createAssembly or openAssembly
  subscribeItemDeleted() {
    this.assetManager.subscribeItemDeleted((id) => {
      this.deletedItemSubject.next(id);
    });
  }

  addItem(topazItem: TopazItem, accessToken: string): Observable<boolean> {
    const assemblyItemData: AssemblyItemData = {
      sourceId: topazItem.id,
      description: topazItem.itemDescription,
      size: topazItem.size,
      base: 'Count',
      measureType: topazItem.measureType,
      quantity: 1,
    };
    if (assemblyItemData.measureType === 'Count') {
      this.assetManager.createCountTypeItem(assemblyItemData, accessToken);
    } else {
      this.assetManager.createLengthTypeItem(assemblyItemData, accessToken);
    }
    return of(true);
  }

  deleteItem(id: string): Observable<boolean> {
    this.assetManager.deleteItem(id);
    return of(true);
  }

  getItems() {
    return of(this.assetManager.getItems());
  }

  getAssembly(name: string) {
    return of(this.assetManager.getCurrentAssemblyFromInMemoryDB(name, 'userName'));
  }

  saveAssembly(name: string, folderPath: string, userName: string, accessToken: string): Observable<Assembly> {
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
