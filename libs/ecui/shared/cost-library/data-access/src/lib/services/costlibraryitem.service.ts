import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CrudService, JsonPatch } from '@hcworkspace/ecui/utils-common';
import { catchError, concatMap, forkJoin, from, map, mergeMap, Observable, of, toArray } from 'rxjs';
import { Item } from '../models/viewmodel/item';
import { ItemDto } from '../models/dto/costlibraries/item';
import { DuplicateImage } from '../models/viewmodel/duplicateImage';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { ItemsPatchChunk } from './items-patch-chunk.model';
import { PageResponse } from '../models/page-response/page-response.model';

@Injectable({
  providedIn: 'root',
})
export class CostLibraryItemService extends CrudService {
  public patchItemsMax: number = 200; // Define how many items to send in a single patchItems HTTP request, backend constraint
  public concurrencyLimit: number = 5; // Define how many HTTP requests to run concurrently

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
   * Performs batch updates for cost library items using JSON Patch format,
   * processing a limited number of batches concurrently.
   * This method divides the updates into smaller chunks (batches for HTTP requests)
   * and then processes these HTTP requests with a specific concurrency limit (e.g., 5 at a time).
   * As one request in the concurrent set finishes, the next pending request starts.
   * @param updates - An object mapping item IDs to their corresponding JSON Patch operations
   * @returns An Observable that emits an array of ItemsPatchChunk objects containing results
   * for each batch, including any error information if a batch fails.
   * The array is emitted only after all batches have been processed.
   * @example
   * const updates = {
   * 'item-123': [{ op: 'replace', path: '/name', value: 'New Name' }],
   * // ... more items
   * };
   * this.costLibraryItemService.patchItems(updates).subscribe(results => {
   * const failedBatches = results.filter(batch => batch.errorMessage);
   * if (failedBatches.length > 0) {
   * console.error('Some batches failed:', failedBatches);
   * } else {
   * console.log('All batches processed successfully:', results);
   * }
   * });
   */
  patchItems(updates: { [itemId: string]: JsonPatch }): Observable<ItemsPatchChunk[]> {
    const updateEntries = Object.entries(updates);

    if (updateEntries.length === 0) {
      return of([]);
    }

    // Create chunks of updates (each chunk will be one HTTP request)
    let batchIndex = 0;
    const chunks: ItemsPatchChunk[] = [];
    for (let i = 0; i < updateEntries.length; i += this.patchItemsMax) {
      const batchEntries = updateEntries.slice(i, i + this.patchItemsMax);
      const batchPatches = Object.fromEntries(batchEntries);
      
      chunks.push({
        chunkIndex: batchIndex++,
        chunkSize: batchEntries.length,
        patches: batchPatches,
        errorMessage: null
      });
    }
    
    // Create an array of Observables, one for each HTTP batch request
    const batchRequestObservables: Observable<ItemsPatchChunk>[] = chunks.map(chunk => 
      this.client.patch<any>(this.apiUri, chunk.patches).pipe(
        map(_ => {
          // Return a new object representing the successful chunk result
          return { ...chunk, errorMessage: null }; 
        }),
        catchError(exception => {
          console.error(
            `Batch update (chunk ${chunk.chunkIndex}) failed with exception: `, 
            exception
          );
          
          // exception.error should contain the actual exception message from the backend
          const errorMessage : string = exception?.error?.toString() || exception?.message?.toString() || 'Batch update failed';

          // Return an Observable of a new object representing the failed chunk result
          return of({ ...chunk, errorMessage });
        })
      )
    );
    
    // Process the batchRequestObservables with the specified concurrencyLimit.
    // from() converts the array of Observables into a stream that emits each Observable.
    // mergeMap() subscribes to these Observables, but only up to `concurrencyLimit` at a time.
    // toArray() collects all results (ItemsPatchChunk) once all inner Observables complete.
    return from(batchRequestObservables).pipe(
      mergeMap(requestObservable => requestObservable, this.concurrencyLimit),
      toArray()
    );
  }

  getAllItems(libraryId: string): Observable<ItemDto[]> {
    const firstPageNumber = 1;
    const firstPageSize = 500;
    const subsequentPageSize = 500;
    const maxConcurrentRequests = 10; // Maximum number of concurrent page requests
    
    // Create an array of Observables, one for each HTTP batch request
    const getRequestsObservables: Observable<ItemsPatchChunk>[] = chunks.map(chunk => 
      this.client.patch<any>(this.apiUri, chunk.patches).pipe(
        map(_ => {
          // Return a new object representing the successful chunk result
          return { ...chunk, errorMessage: null }; 
        }),
        catchError(exception => {
          console.error(
            `Batch update (chunk ${chunk.chunkIndex}) failed with exception: `, 
            exception
          );
          
          // exception.error should contain the actual exception message from the backend
          const errorMessage : string = exception?.error?.toString() || exception?.message?.toString() || 'Batch update failed';

          // Return an Observable of a new object representing the failed chunk result
          return of({ ...chunk, errorMessage });
        })
      )
    );
    
    return from(getRequestsObservables).pipe(
      mergeMap(requestObservable => requestObservable, this.concurrencyLimit),
      toArray()
    );

    // Call getItems for first page with smaller page size to get a quick response
    return this.getItemsWithPaging(libraryId, firstPageNumber, 10).pipe(
      mergeMap((firstItemsPage) => {
        if (!firstItemsPage || firstItemsPage.totalItems === 0) {
          return of([]);
        }

        // Calculate remaining items after the first page
        const remainingItems = firstItemsPage.totalItems - firstPageSize;
        
        // If no more items or all fit in first page, return just the first page
        if (remainingItems <= 0) {
          return of([firstItemsPage]);
        }
        
        // Calculate how many additional pages we need with the larger page size
        const additionalPages = Math.ceil(remainingItems / subsequentPageSize);
        
        // Create array of page numbers for remaining pages (starting at 2)
        const remainingPageNumbers = Array.from(
          { length: additionalPages }, 
          (_, i) => i + 1
        );
        
        // Split the remaining pages into chunks of maxConcurrentRequests
        const pageChunks: number[][] = [];
        for (let i = 0; i < remainingPageNumbers.length; i += maxConcurrentRequests) {
          pageChunks.push(remainingPageNumbers.slice(i, i + maxConcurrentRequests));
        }

        // Process each chunk of pages sequentially, with pages within each chunk processed in parallel
        return from(pageChunks).pipe(
          // Process one chunk at a time
          concatMap(pageChunk => {            // For each page in the chunk, create an observable with the larger page size
            const chunkRequests = pageChunk.map(page => 
              this.getItemsWithPaging(libraryId, page, subsequentPageSize)
            );
            
            // Process all requests in the current chunk in parallel
            return forkJoin(chunkRequests);
          }),
          toArray(),

          // Flatten the array of arrays into a single array
          map(chunkResults => {
            // Flatten array of chunk results and add the first page
            return [firstItemsPage, ...chunkResults.flat()];
          })
        );
      }),

      map((pageResponses: PageResponse<ItemDto>[]) => {
        return this.extractItemsFromPages(pageResponses)
      })
    );
  }
  private getItemsWithPaging(libraryId: string, pageNumber: number, pageSize: number = 100): Observable<PageResponse<ItemDto>> {
    return this.getRequest<PageResponse<ItemDto>>(`${libraryId}/paging?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }

  private extractItemsFromPages(pageResponses: PageResponse<ItemDto>[]): ItemDto[] {
    let itemsList: ItemDto[] = [];
    pageResponses.forEach((itemsPage: PageResponse<ItemDto>) => {
      if (itemsPage.items && itemsPage.itemCount > 0) {
        itemsPage.items.forEach((currentItem: ItemDto) => {
                itemsList.push(currentItem);
        })
      }
    });
    return itemsList;
  }

}


