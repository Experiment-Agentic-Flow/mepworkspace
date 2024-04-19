import { WbsOrganizerService } from './wbs.organizer.service';
import { Inject, Injectable } from '@angular/core';
import { Observable, catchError, concatMap, switchMap, throwError } from 'rxjs';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { HttpClient } from '@angular/common/http';
import { WBS_REFERENCE_DATA_BASE_URI } from '@hcworkspace/hcui/wbs/tokens';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WbsFilter } from '../models/wbsFilter';
import { WbsTreeToCreate } from '../models/wbsTreeToCreate';
import { WbsTreeResponse } from '../models/wbsTreeResponse';

@Injectable({
  providedIn: 'root'
})
export class WbsService {
  constructor(@Inject(WBS_REFERENCE_DATA_BASE_URI) private wbsReferenceDataURI: string, private httpClient: HttpClient,
    private wbsOrganizerService: WbsOrganizerService) {}

  loadReferenceData(): Observable<WbsReferenceData[]> {
    return this.httpClient.get<WbsReferenceData[]>(this.wbsReferenceDataURI + '/referencedata');
  }

  createEstimateWbs(wbsFilter: WbsFilter): Observable<WorkBreakdownTree[]> {
    return this.httpClient.post<WorkBreakdownTree[]>(`${this.wbsReferenceDataURI}/wbs/estimatewbs`, wbsFilter);
  }

  createForest(customerForest: string, treeToCreate: WbsTreeToCreate): Observable<WbsTreeResponse> {
    const bodyRequest = {
      customerForest: customerForest,
      treeToCreate: treeToCreate
    };

    return this.httpClient.post<WbsTreeResponse>(`${this.wbsReferenceDataURI}/wbs/createforest`, bodyRequest);
  }

  createTree(customerForest: string, treeToCreate: WbsTreeToCreate): Observable<WbsTreeResponse> {
    const bodyRequest = {
      customerForest: customerForest,
      treeToCreate: treeToCreate
    };
    return this.httpClient.post<WbsTreeResponse>(`${this.wbsReferenceDataURI}/wbs/createtree`, bodyRequest);
  }

  loadTags(forestId: string, treeId: string, deletedTags: boolean): Observable<WbsNode[]>{
    return this.httpClient.get<WbsNode[]>(`${this.wbsReferenceDataURI}/wbs/loadtags/${forestId}/${treeId}/${deletedTags}`).pipe(
      catchError((error) => {
        if (error.response.status === 403) {
          return this.wbsOrganizerService.refreshConnectActivations()
            .pipe(concatMap(() => this.wbsOrganizerService.refreshClaimsCache()))
            .pipe(switchMap(() => throwError({ retry: true })));
        }
        return throwError(error);
      })
    )
  }

  updateWbsTags(tagsToUpdate: WbsNode[], forestId: string, treeId: string): Observable<WbsNode[]> {
    const bodyRequest = {
      tagsToUpdate: tagsToUpdate,
      forestId: forestId,
      treeId: treeId
    };
    return this.httpClient.post<WbsNode[]>(`${this.wbsReferenceDataURI}/wbs/updatetags`, bodyRequest);
  }
}
