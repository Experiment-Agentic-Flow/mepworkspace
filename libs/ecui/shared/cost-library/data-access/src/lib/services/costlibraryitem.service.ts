import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CrudService, JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { Observable } from 'rxjs';
import { CostLibraryConfig } from '../../../../../../twineui/cost-library/data-access/src/lib/config/cost-library.config';
import { DomSanitizer } from '@angular/platform-browser';
import { DuplicateImage } from '@hcworkspace/ecui/cost-library/data-access';
import { Item } from '../models/viewmodel/item';
import { ItemDto } from '../models/dto/costlibraries/item';

@Injectable({
  providedIn: 'root',
})
export class CostLibraryItemService extends CrudService {
  constructor(
    http: HttpClient,
    @Inject(CostLibraryConfig) public env: CostLibraryConfig,
    private readonly sanitizer: DomSanitizer
  ) {
    // It's defined in twineui\src\assets\environment.*.js, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // items is from the prefix of controller name, ItemsController
    super(env.costLibraryURI, 'items', http);
  }

  checkWbsIsInUse(wbsIds: string[]): Observable<boolean> {
    return this.postRequest<boolean>('CheckWbsIsInUse', wbsIds);
  }

  uploadImageAndUpdateDomain(file: FormData): Observable<string> {
    this.headers = new HttpHeaders({ 'Accept-Language': localStorage.getItem('languageId') });
    this.headers.append('Content-Type', 'multipart/form-data');
    this.headers.append('responseType', 'text');
    return this.client.post(this.getApiUri('UploadImageAndUpdateDomain'), file, {
      headers: this.headers,
      responseType: 'text',
    });
  }

  uploadImage(file: FormData): Observable<string> {
    this.headers = new HttpHeaders({ 'Accept-Language': localStorage.getItem('languageId') });
    this.headers.append('Content-Type', 'multipart/form-data');
    this.headers.append('responseType', 'text');
    return this.client.post(this.getApiUri('UploadImage'), file, { headers: this.headers, responseType: 'text' });
  }

  deleteImage(fileDetails: FormData): Observable<boolean> {
    console.log(fileDetails);
    this.headers = new HttpHeaders({ 'Accept-Language': localStorage.getItem('languageId') });
    this.headers.append('Content-Type', 'multipart/form-data');
    this.headers.append('responseType', 'text');
    return this.client.post<boolean>(this.getApiUri('DeleteImage'), fileDetails, { headers: this.headers });
  }

  downloadImage(imageId: string): Observable<ArrayBuffer> {
    return this.getRequest<ArrayBuffer>(`DownloadImage/${imageId}`);
  }

  getFile(imageUrl: string): Observable<Blob> {
    return this.client.get(this.getApiUri(imageUrl), { responseType: 'blob' });
  }

  duplicateImage(items: DuplicateImage[]): Observable<any> {
    return this.client.post<DuplicateImage[]>(this.getApiUri('DuplicateImage'), items);
  }
  getItemsByIds(itemIds: string[]): Observable<ItemDto[]> {
    return this.client.post<ItemDto[]>(this.getApiUri('ItemsByIds'), itemIds);
  }
  updateItemsByIds(updates: { [itemId: string]: JsonPatch }): Observable<Item[]> {
    return this.client.patch<Item[]>(this.getApiUri('BatchUpdate'), updates);
  }
}
