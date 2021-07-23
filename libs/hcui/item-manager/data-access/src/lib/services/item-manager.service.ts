import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ItemManagerConfig } from '../config/item-manager.config';
import { catchError } from 'rxjs/operators';
import { ItemManagerObject, Discriminator, Origin, PartViewModel } from '../models/item-manager.model';
import { Observable, of } from 'rxjs';
import { CustomItemFormModel } from '../models/custom-item-form.model';
import { FavoriteViewModel, FavoriteItemViewModel } from '@hcworkspace/data-models/estimate-models';

@Injectable( )
export class ItemManagerService {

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

  loadFavoriteLists(): Observable<FavoriteViewModel[]> {
    return this.httpClient.get<any>(this.config.favoriteURI);
  }

  loadItemList(listId: string, origin: Origin, discriminator: Discriminator): Observable<ItemManagerObject> {
    discriminator = Discriminator.US;
    const url = `${this.config.itemManagerFolderURI}/${discriminator}/${origin}/${listId}`;
    console.log("itemList", url);
    return this.httpClient.get<ItemManagerObject>(url);
  }

  saveFavoriteList(favorite: FavoriteViewModel): Observable<any> {
    return this.httpClient.post<any>(this.config.favoriteURI, favorite);
  }

  saveSeedData(seedData: FavoriteViewModel[]): Observable<any> {
    return this.httpClient.post<any>(`${this.config.favoriteURI}/seeddata`, seedData);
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
    console.log("url", url);
    return this.httpClient.get<PartViewModel[]>(url);
  }

  deleteCustomItem(partId: string): Observable<any> {
    return this.httpClient.delete(`${this.config.itemManagerPartURI}/${partId}`);
  }

  checkUserPermission(folderId: string): Observable<boolean> {
    const url = `${this.config.itemManagerFolderURI}/checkUserPermission/${folderId}`;
    return this.httpClient.get<boolean>(url);
  }

  loadFavorite(favoriteId: string): Observable<FavoriteViewModel> {
    const url = `${this.config.favoriteURI}/${favoriteId}`;
    return this.httpClient.get<FavoriteViewModel>(url);
  }

  deleteFavoriteList(favoriteId: string): Observable<any> {
    const url = `${this.config.favoriteURI}/${favoriteId}`;
    return this.httpClient.delete(url, { headers: { "No-Toast-On-Error" : "true" }});
  }

  deleteFavoriteItem(favoriteId: string, favoriteItemId: string): Observable<any> {
    const url = `${this.config.favoriteURI}/${favoriteId}/items/${favoriteItemId}`;
    return this.httpClient.delete(url, { headers: { "No-Toast-On-Error" : "true" }});
  }

  saveFavoriteItems(favoriteId: string, favoriteListItem: FavoriteItemViewModel): Observable<FavoriteItemViewModel[]> {
    const url = `${this.config.favoriteURI}/${favoriteId}/items`;
    return this.httpClient.post<any>(url, [favoriteListItem],{ headers: { "No-Toast-On-Error" : "true" }});
  }

}
