import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ItemManagerConfig } from '../config/item-manager.config';
import { catchError } from 'rxjs/operators';
import { TakeoffList } from '../models/takeoff-list.model';
import { ItemManagerObject, Discriminator, Origin, PartViewModel } from '../models/item-manager.model';
import { Observable, of } from 'rxjs';
import { CustomItemFormModel } from '../models/custom-item-form.model';

@Injectable( )
export class ItemManagerService {

  mockTakeoffListData: TakeoffList[] = [
      { id: "1", name: "PVC, DWV, SCH 40, Solvent Cement" },
      { id: "2", name: "Cast Iron, DWV, Service Weight, Gasket" },
      { id: "3", name: "Copper, Type L, 95/5 Solder" },
      { id: "4", name: "Cast Iron, DWV, Class 100, No-Hub" },
      { id: "5", name: "ABS, DWV, SCH 40, Solvent Cement" },
      { id: "6", name: "Cast Iron, Black, 250#, Thread" },
      { id: "7", name: "Carbon Steel, Galv, Std Wt, Groove" },
      { id: "8", name: "PVC, DWV, SDR35, Gasket" },
      { id: "9", name: "Copper, Type L, Press" },
      { id: "10", name: "Malleable Iron, Black, 150#, Thread, Galv, Std Wt, Groove" }
  ];

  constructor(@Inject(ItemManagerConfig) private config: ItemManagerConfig, private httpClient: HttpClient) { }

  loadFolder(parentId: string, origin: Origin, discriminator: Discriminator): Observable<ItemManagerObject> {
    const url = `${this.config.itemManagerFolderURI}/${discriminator}/${origin}/${parentId}`;
    return this.httpClient.get<ItemManagerObject>(url);
  }

  saveFolder(saveFolder: ItemManagerObject): Observable<ItemManagerObject> {
    return this.httpClient.post<ItemManagerObject>(this.config.itemManagerFolderURI, saveFolder);
  }

  editFolder(editFolder: ItemManagerObject): Observable<ItemManagerObject> {
    return this.httpClient.post<ItemManagerObject>(this.config.itemManagerFolderURI, editFolder);
  }

  deleteFolder(folderId: string): Observable<string> {
    return this.httpClient.delete<string>(`${this.config.itemManagerFolderURI}/${folderId}`, { headers: { "No-Toast-On-Error" : "true" }});
  }

  loadTakeoffLists(): Observable<TakeoffList[]> {
    const url = `${this.config.itemManagerFolderURI}/takeofflists`;
    return this.httpClient.get<any>(url).pipe(
      catchError(()=> of(this.mockTakeoffListData)),
    );
  }

  loadItemList(listId: string, origin: Origin, discriminator: Discriminator): Observable<ItemManagerObject> {
    const url = `${this.config.itemManagerFolderURI}/${discriminator}/${origin}/${listId}`;
    return this.httpClient.get<ItemManagerObject>(url);
  }

  saveTakeoffList(takeoffListName: string, region?: string): Observable<ItemManagerObject> {
    let takeOffListObject: ItemManagerObject = new ItemManagerObject(region);
    takeOffListObject = {...takeOffListObject, name: takeoffListName, origin: Origin.TakeoffList, isItemList: true };
    return this.httpClient.post<ItemManagerObject>(this.config.itemManagerFolderURI, takeOffListObject);
  }

  editTakeoffList(takeoffList: TakeoffList): Observable<TakeoffList> {
    return this.httpClient.put<TakeoffList>(`${this.config.itemManagerFolderURI}/takeofflist`, takeoffList)
  }

  createCustomItem(customItem: CustomItemFormModel): Observable<PartViewModel> {
    return this.httpClient.post<PartViewModel>(this.config.itemManagerPartURI, customItem);
  }

  updateCustomItem(customItem: CustomItemFormModel): Observable<PartViewModel> {
    return this.httpClient.put<PartViewModel>(this.config.itemManagerPartURI, customItem);
  }

  loadMaterialsList(): Observable<string[]> {
    return this.httpClient.get<any>(`${this.config.itemManagerPartURI}/materials`);
  }

  loadItemTypesList(): Observable<string[]> {
    return this.httpClient.get<any>(`${this.config.itemManagerPartURI}/itemtypes`);
  }

  loadManufacturersList(): Observable<string[]> {
    return this.httpClient.get<any>(`${this.config.itemManagerPartURI}/manufacturers`);
  }

  getPartList(itemListId: string): Observable<PartViewModel[]> {
    const url = `${this.config.itemManagerPartURI}/itemlistparts/${itemListId}`;
    return this.httpClient.get<PartViewModel[]>(url);
  }

  deleteCustomItem(partId: string): Observable<any> {
    return this.httpClient.delete(`${this.config.itemManagerPartURI}/${partId}`);
  }

  checkUserPermission(folderId: string): Observable<boolean> {
    const url = `${this.config.itemManagerFolderURI}/checkUserPermission/${folderId}`;
    return this.httpClient.get<boolean>(url);
  }
}
