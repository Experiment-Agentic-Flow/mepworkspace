import { Inject, Injectable } from '@angular/core';
import { Observable, catchError, concatMap, from, switchMap, throwError } from 'rxjs';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { HttpClient } from '@angular/common/http';
import { CONNECT_ECOM_URI, ORGANIZER_URI, WBS_REFERENCE_DATA_BASE_URI } from '@hcworkspace/hcui/wbs/tokens';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WbsFilter } from '../models/wbsFilter';
import { WbsTreeToCreate } from '../models/wbsTreeToCreate';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { OrganizerClient } from './organizer.client';
import { ListTreesResponse } from 'trimble-connect-sdk';
import * as TC from 'trimble-connect-sdk';

@Injectable({
  providedIn: 'root'
})
export class WbsService {
  constructor(@Inject(WBS_REFERENCE_DATA_BASE_URI) private wbsReferenceDataURI: string,
              @Inject(ORGANIZER_URI) private organizerURI: string,
              @Inject(CONNECT_ECOM_URI) private connectEcomURI: string,
              private httpClient: HttpClient,
              private organizerClient: OrganizerClient) {}

  loadReferenceData(): Observable<WbsReferenceData[]> {
    return this.httpClient.get<WbsReferenceData[]>(this.wbsReferenceDataURI + '/referencedata');
  }

  createEstimateWbs(wbsFilter: WbsFilter): Observable<WorkBreakdownTree[]> {
    return this.httpClient.post<WorkBreakdownTree[]>(`${this.wbsReferenceDataURI}/wbs/estimatewbs`, wbsFilter);
  }

  createForest(categoryToCreate: WbsTreeToCreate): Observable<WbsTreeResponse> {
    return this.httpClient.post<WbsTreeResponse>(`${this.wbsReferenceDataURI}/wbs/forest`, categoryToCreate).pipe(
      catchError((error) => {
        if(error.status === 409) {
          return this.refreshConnectActivations()
          .pipe(concatMap(() => this.refreshClaimsCache()))
          .pipe(switchMap(() => throwError({ retry: true })));
        }
        return throwError(error);
      })
    );;
  }

  createCategories(categoriesToCreate: WbsTreeToCreate[]): Observable<WbsTreeResponse[]> {
    return this.httpClient.post<WbsTreeResponse[]>(`${this.wbsReferenceDataURI}/wbs/categories`, categoriesToCreate).pipe(
      catchError((error) => {
        if(error.status === 409) {
          return this.refreshConnectActivations()
          .pipe(concatMap(() => this.refreshClaimsCache()))
          .pipe(switchMap(() => throwError({ retry: true })));
        }
        return throwError(error);
      })
    );
  }

  loadTags(forestId: string, categoryId: string, deletedTags: boolean): Observable<WbsNode[]>{
    return this.httpClient.get<WbsNode[]>(`${this.wbsReferenceDataURI}/wbs/tags/${forestId}/${categoryId}/${deletedTags}`).pipe(
      catchError((error) => {
        if (error.status === 403) {
          return this.refreshConnectActivations()
            .pipe(concatMap(() => this.refreshClaimsCache()))
            .pipe(switchMap(() => throwError({ retry: true })));
        }
        return throwError(error);
      })
    )
  }

  listCategories(forestId: string): Observable<WbsTreeResponse[]> {
    return this.httpClient.get<WbsTreeResponse[]>(`${this.wbsReferenceDataURI}/wbs/categories/${forestId}`);
  }

  getCategory(treeId: string, forestId: string): Observable<WbsTreeResponse> {
    return this.httpClient.get<WbsTreeResponse>(`${this.wbsReferenceDataURI}/wbs/category/${treeId}/${forestId}`);
  }

  updateWbsTags(tagsToUpdate: WbsNode[], forestId: string, categoryId: string): Observable<WbsNode[]> {
    const bodyRequest = {
      tagsToUpdate: tagsToUpdate,
      forestId: forestId,
      categoryId: categoryId
    };
    return this.httpClient.post<WbsNode[]>(`${this.wbsReferenceDataURI}/wbs/tags`, bodyRequest);
  }

  listTrees(customerForestId: string): Observable<TC.ServiceResponse<ListTreesResponse>> {
    return from(this.organizerClient.listTrees(customerForestId))
  }

  refreshClaimsCache() {
    return this.httpClient.get<any>(this.organizerURI + '/me?refresh=true');
  }

  refreshConnectActivations() {
    return this.httpClient.get<any>(this.connectEcomURI + '/activations?refresh=true');
  }
}
