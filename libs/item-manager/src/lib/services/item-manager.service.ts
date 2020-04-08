import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ItemManagerConfig } from '../config/item-manager.config';
import { ItemManagerObject } from '../models/item-manager.model';
import { Observable } from 'rxjs';

@Injectable( )
export class ItemManagerService {

  constructor(@Inject(ItemManagerConfig) private config: ItemManagerConfig, private httpClient: HttpClient) { }

  loadFolder(parentId: string): Observable<ItemManagerObject> {
    const url = `${this.config.itemManagerURI}/navigation/${parentId}`;
    return this.httpClient.get<ItemManagerObject>(url);
  }

  saveFolder(saveFolder: ItemManagerObject): Observable<ItemManagerObject> {
    return this.httpClient.post<ItemManagerObject>(this.config.itemManagerURI, saveFolder);
  }

  editFolder(editFolder: ItemManagerObject): Observable<ItemManagerObject> {
    return this.httpClient.post<ItemManagerObject>(this.config.itemManagerURI, editFolder);
  }

  loadTakeoffLists(): Observable<ItemManagerObject> {
    const url = `${this.config.itemManagerURI}/takeofflists`;
    return this.httpClient.get<ItemManagerObject>(url);
  }
}