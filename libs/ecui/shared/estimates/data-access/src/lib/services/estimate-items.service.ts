import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, from, map, mergeMap, Observable, of, toArray } from 'rxjs';
import { EstimatesConfig } from '../config/estimate.config';
import { EstimateItemDto } from '@hcworkspace/ecui/shared/estimates/model';
import { PageResponse } from '../models/dto/page-response.model';

@Injectable({
  providedIn: 'root'
})
export class EstimateItemService {
  public concurrencyLimit: number = 5; // Define how many HTTP requests to run concurrently


  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US', 'X-Application': 'EstimationConstruct' });
  private readonly apiUriItem : string;
  constructor(protected client: HttpClient, @Inject(EstimatesConfig) public env: EstimatesConfig) {
    this.apiUriItem = env.estimateItemURI;
  }

  // This method "addEstimateItems" is terribly named.  It is used to submit trackablechanges
  // to the estimateItem service which will handle updating history for any type of record,
  // but it also parseds the trackable changes for estimateItem records and actually does the work of adding, updating, and deleting them  
  addEstimateItems(value: string[]): Observable<any> {
    return this.client.post<string[]>(`${this.apiUriItem}/History`, value, { headers: this.getHeaders });
  }

  // getByEstimateId(estimateId: string):Observable<any>{
  //   return this.client.get<any>(`${this.apiUriItem}/EstimateItem/EstimateItems/${estimateId}`, { headers: this.getHeaders })
  // }

  canUnlinkAnnotation(estimateId: string, annotationId: string):Observable<boolean>{
    return this.client.get<boolean>(`${this.apiUriItem}/EstimateItem/EstimateItems/${estimateId}/${annotationId}`, { headers: this.getHeaders })
  }

  private get getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    this.headers = this.headers.set('Accept-Language', languageId? languageId:'en-US');
    return this.headers;
  }

  // Retrieve metadata about total items and pages
  getByEstimateId(estimateId: string): Observable<EstimateItemDto[]> {
    return this.getItemsWithPaging(estimateId, 1, 10).pipe(
      mergeMap((firstPage) => {
        if (!firstPage || firstPage.totalElements === 0) {
          return of([]);
        }

        const totalItems = firstPage.totalElements;
        const pageSize = 500;
        const totalPages = Math.ceil(totalItems / pageSize);
        
        // If all items fit in one page, fetch that single page
        if (totalPages <= 1) {
          return this.getItemsWithPaging(estimateId, 1, pageSize).pipe(
            map(page => page.items || [])
          );
        }
        
        // Create an array of page numbers (starting at 1)
        const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
        
        // Create observables for each page request
        const pageRequestObservables = pageNumbers.map(pageNumber => 
          this.getItemsWithPaging(estimateId, pageNumber, pageSize).pipe(
            map(page => page.items || []),
            catchError(error => {
              console.error(`Failed to fetch page ${pageNumber}:`, error);
              return of([] as EstimateItemDto[]); // Return empty array on error
            })
          )
        );
        
        // Process page requests with the specified concurrency limit
        return from(pageRequestObservables).pipe(
          mergeMap(pageObservable => pageObservable, this.concurrencyLimit),
          toArray(),
          map(pageResults => {
            // Flatten the array of page results into a single array of items
            return pageResults.flat();
          })
        );
      })
    );
  }

  private getItemsWithPaging(estimateId: string, pageNumber: number = 1, pageSize: number = 25): Observable<PageResponse<EstimateItemDto>> {
    return this.client.get<PageResponse<EstimateItemDto>>(`${this.apiUriItem}/EstimateItem?estimateId=${estimateId}&pageSize=${pageSize}&pageNumber=${pageNumber}`, { headers: this.getHeaders });
  }
}
