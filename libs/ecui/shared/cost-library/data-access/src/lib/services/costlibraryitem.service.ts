import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CrudService, JsonPatch } from '@hcworkspace/ecui/utils-common';
import { catchError, forkJoin, map, Observable, of, throwError } from 'rxjs';
import { Item } from '../models/viewmodel/item';
import { ItemDto } from '../models/dto/costlibraries/item';
import { DuplicateImage } from '../models/viewmodel/duplicateImage';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { ItemsPatchChunk } from './items-patch-chunk.model';

@Injectable({
  providedIn: 'root',
})
export class CostLibraryItemService extends CrudService {
  constructor(
    http: HttpClient,
    @Inject(CostLibraryConfig) public env: CostLibraryConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // items is from the prefix of controller name, ItemsController
    super(env.costLibraryURI, 'items', http);
  }

  checkWbsIsInUse(wbsIds: string[]): Observable<boolean> {
    return this.postRequest<boolean>('CheckWbsIsInUse', wbsIds);
  }

  uploadImageAndUpdateDomain(file: FormData): Observable<string> {
    return this.postForm<string>('UploadImageAndUpdateDomain', file);
  }

  uploadImage(file: FormData): Observable<string> {
    return this.postForm<string>('UploadImage', file);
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

  /**
   * Performs batch updates in parallel for cost library items using JSON Patch format.
   * 
   * This method divides the updates into smaller chunks (batches) to avoid exceeding
   * server limits, then sends all batches in parallel using forkJoin.
   * 
   * @param updates - An object mapping item IDs to their corresponding JSON Patch operations
   * @returns An Observable that emits an array of ItemsPatchChunk objects containing results
   *          for each batch, including any error information if a batch fails
   * 
   * @example
   * const updates = {
   *   'item-123': [{ op: 'replace', path: '/name', value: 'New Name' }],
   *   'item-456': [{ op: 'replace', path: '/price', value: 99.99 }]
   * };
   * this.costLibraryItemService.batchUpdateParallel(updates).subscribe(results => {
   *   const failed = results.filter(batch => batch.errorMessage);
   *   if (failed.length) console.error('Some batches failed:', failed);
   * });
   */
  patchItems(updates: { [itemId: string]: JsonPatch }): Observable<ItemsPatchChunk[]> {
    const updateEntries = Object.entries(updates);
    const maxBatchSize = 200;
    
    // Early return for empty updates
    if (updateEntries.length === 0) {
      return of([]);
    }
   
    // Create batches of updates
    let batchIndex = 0;
    const chuncks: ItemsPatchChunk[] = [];
    for (let i = 0; i < updateEntries.length; i += maxBatchSize) {
      const batchEntries = updateEntries.slice(i, i + maxBatchSize);
      
      // Convert array entries back to object format
      const batchPatches = Object.fromEntries(batchEntries);
      
      chuncks.push({
        chunkIndex: batchIndex++,
        chunkSize: batchEntries.length,
        patches: batchPatches,
        errorMessage: null
      });
    }
    
    // Create observables for each batch
    const batchRequests = chuncks.map(batch => 
      this.client.patch<any>(this.apiUri, batch.patches).pipe(
        map(_ => {
          // Return the batch directly
          return batch;
        }),
        catchError(error => {
          console.error(
            `Batch update failed for items: ${Object.keys(batch.patches).join(', ')}`, 
            error
          );

          const errorMessage : string = error?.message.toString() || 'Batch update failed';
          batch.errorMessage = errorMessage;
          
          return of(batch);
        })
      )
    );
    
    // Process all requests in parallel
    return forkJoin([...batchRequests]);
  }
}


