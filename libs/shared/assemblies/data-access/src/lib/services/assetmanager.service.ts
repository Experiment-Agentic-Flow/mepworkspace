import { Inject, Injectable } from '@angular/core';
import { Assembly } from '@hcworkspace/shared/assemblies/model';
import { IAssetManager, Item, TopazItem } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';
import { BehaviorSubject, from, Observable, of } from 'rxjs';

import { AssetManagerConfig } from '../config/assetmanager-config.service';

@Injectable({
  providedIn: 'root',
})
export class AssetManagerService {
  private addedItemSubject = new BehaviorSubject<Item>(null);
  addedItem$ = this.addedItemSubject.asObservable();

  private deletedItemSubject = new BehaviorSubject<string>(null);
  deletedItem$ = this.deletedItemSubject.asObservable();

  constructor(@Inject(AssetManagerConfig) private assetManager: IAssetManager) {}

  createAssembly() {
    return from(this.assetManager.createAssembly());
  }

  // the subscribe should be done after createAssembly or openAssembly
  subscribeItemInserted() {
    this.assetManager.subscribeItemInserted((item) => {
      console.log(item);
      this.addedItemSubject.next(item);
    });
  }

  // the subscribe should be done after createAssembly or openAssembly
  subscribeItemDeleted() {
    this.assetManager.subscribeItemDeleted((id) => {
      this.deletedItemSubject.next(id);
    });
  }

  addItem(topazItem: TopazItem, metadata?: Map<string, string> | undefined): Observable<boolean> {
    this.assetManager.addItem(topazItem, metadata);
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

  saveAssembly(name: string, folderPath: string, userName: string, accessToken: string) {
    //: Observable<Assembly>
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
