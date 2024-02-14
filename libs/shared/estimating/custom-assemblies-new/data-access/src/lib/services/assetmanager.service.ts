import { Assembly, CalculationBaseType, MeasureType, TopazItem } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { AssemblyItemData, AssetData, IAssetManager, Item } from '@trimble-creator/assembly';
import { AssetManagerConfig } from '../config/assetmanager-config.service';
import { Inject, Injectable } from '@angular/core';
import { from, Observable, of, ReplaySubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AssetManagerService {
  private updatedItemsSubject = new ReplaySubject<Item[]>(1);
  updatedItems$ = this.updatedItemsSubject.asObservable();
  assemblyIsSaved$ = this.assetManager.assemblySaved$;

  constructor(@Inject(AssetManagerConfig) private assetManager: IAssetManager) {}

  createAssembly(): Observable<boolean> {
    this.assetManager.createAssembly();
    this.assemblyItemsUpdated();
    return of(true);
  }

  // the subscribe should be done after createAssembly or openAssembly
  private assemblyItemsUpdated() {
    this.assetManager.assemblyItemsUpdated((items) => {
      this.updatedItemsSubject.next(items);
    });
  }

  reset() {
    this.updatedItemsSubject.next([]);
  }

  addItem(topazItem: TopazItem, accessToken: string): Observable<boolean> {
    const assemblyItemData: AssemblyItemData = {
      sourceId: topazItem.id,
      description: topazItem.itemDescription,
      size: topazItem.size,
      base: CalculationBaseType.Count,
      measureType: topazItem.measureType,  
      quantity: 1,
    };
    if (assemblyItemData.measureType === MeasureType.Count) {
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

  saveAssembly(
    name: string,
    folderId: string,
    userName: string,
    accessToken: string,
    fileName?: string
  ): Observable<Assembly> {
    const assemblyData: AssetData = {
      assetName: name,
      parentFolderId: folderId,
      fileName,
    };

    return from(this.assetManager.saveAssembly(assemblyData, accessToken));
  }

  openAssembly(id: string, accessToken: string) {
    this.assetManager.openAssembly(id, accessToken);
    this.assemblyItemsUpdated();
    return of(true);
  }

  updateItem(id: string, measureType: MeasureType, quantity: number): Observable<boolean> {
    if (measureType === MeasureType.Count) {
      this.assetManager.updateItemCount(id, quantity);
    } else {
      this.assetManager.updateItemLength(id, quantity);
    }
    return of(true);
  }

  getViewer() {
    return this.assetManager.initWeb3d();
  }

  async fitGridToView() {
    await this.assetManager.fitGridToView();
  }

  //clears the database and stops the notifications
  clearInMemoryDatabase(): Observable<boolean> {
    this.assetManager.clearInMemoryDatabase();
    return of(true);
  }
}
