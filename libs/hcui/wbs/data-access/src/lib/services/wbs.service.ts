import { Inject, Injectable } from '@angular/core';
import { Observable, catchError, concatMap, switchMap, throwError } from 'rxjs';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { HttpClient } from '@angular/common/http';
import { CONNECT_ECOM_URI, ORGANIZER_URI, WBS_REFERENCE_DATA_BASE_URI } from '@hcworkspace/hcui/wbs/tokens';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WbsFilter } from '../models/wbsFilter';
import { WbsTreeToCreate } from '../models/wbsTreeToCreate';
import { WbsTreeResponse } from '../models/wbsTreeResponse';

@Injectable({
  providedIn: 'root'
})
export class WbsService {
  constructor(@Inject(WBS_REFERENCE_DATA_BASE_URI) private wbsReferenceDataURI: string,
              @Inject(ORGANIZER_URI) private organizerURI: string,
              @Inject(CONNECT_ECOM_URI) private connectEcomURI: string,
              private httpClient: HttpClient) {}

  loadReferenceData(): Observable<WbsReferenceData[]> {
    return this.httpClient.get<WbsReferenceData[]>(this.wbsReferenceDataURI + '/referencedata');
  }

  createEstimateWbs(wbsFilter: WbsFilter): Observable<WorkBreakdownTree[]> {
    return this.httpClient.post<WorkBreakdownTree[]>(`${this.wbsReferenceDataURI}/wbs/estimatewbs`, wbsFilter);
  }

  createForest(treeToCreate: WbsTreeToCreate): Observable<WbsTreeResponse> {
    const bodyRequest = {
      treeToCreate: treeToCreate
    };

    return this.httpClient.post<WbsTreeResponse>(`${this.wbsReferenceDataURI}/wbs/createforest`, bodyRequest).pipe(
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

  createTrees(forestId: string, treesToCreate: WbsTreeToCreate[]): Observable<WbsTreeResponse[]> {
    const bodyRequest = {
      forestId: forestId,
      treesToCreate: treesToCreate
    };
    return this.httpClient.post<WbsTreeResponse[]>(`${this.wbsReferenceDataURI}/wbs/createtrees`, bodyRequest).pipe(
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

  loadTags(forestId: string, treeId: string, deletedTags: boolean): Observable<WbsNode[]>{
    return this.httpClient.get<WbsNode[]>(`${this.wbsReferenceDataURI}/wbs/loadtags/${forestId}/${treeId}/${deletedTags}`).pipe(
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

  listTrees(forestId: string): Observable<WbsTreeResponse[]> {
    return this.httpClient.get<WbsTreeResponse[]>(`${this.wbsReferenceDataURI}/wbs/listtrees/${forestId}`);
  }

  updateWbsTags(tagsToUpdate: WbsNode[], forestId: string, treeId: string): Observable<WbsNode[]> {
    const bodyRequest = {
      tagsToUpdate: tagsToUpdate,
      forestId: forestId,
      treeId: treeId
    };
    return this.httpClient.post<WbsNode[]>(`${this.wbsReferenceDataURI}/wbs/updatetags`, bodyRequest);
  }

  refreshClaimsCache() {
    return this.httpClient.get<any>(this.organizerURI + '/me?refresh=true');
  }

  refreshConnectActivations() {
    return this.httpClient.get<any>(this.connectEcomURI + '/activations?refresh=true');
  }
}
