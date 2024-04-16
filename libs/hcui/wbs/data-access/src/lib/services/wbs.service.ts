import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { HttpClient } from '@angular/common/http';
import { WBS_REFERENCE_DATA_BASE_URI } from '@hcworkspace/hcui/wbs/tokens';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WbsEstimateFilter } from '../models/wbsEstimateFilter';

@Injectable({
  providedIn: 'root'
})
export class WbsService {
  constructor(@Inject(WBS_REFERENCE_DATA_BASE_URI) private wbsReferenceDataURI: string, private httpClient: HttpClient) {}

  loadReferenceData(): Observable<WbsReferenceData[]> {
    return this.httpClient.get<WbsReferenceData[]>(this.wbsReferenceDataURI + '/referencedata');
  }

  createEstimateWbs(wbsEstimateFilter: WbsEstimateFilter): Observable<WorkBreakdownTree[]> {
    return this.httpClient.post<WorkBreakdownTree[]>(`${this.wbsReferenceDataURI}/wbs/estimatewbs`, wbsEstimateFilter);
  }

  updateWbsTags(tagsToUpdate: WbsNode[], forestId: string, treeId: string): Observable<WbsNode[]> {
    const bodyRequest = {
      tagsToUpdate: tagsToUpdate,
      forestId: forestId,
      treeId: treeId
    };
    return this.httpClient.post<WbsNode[]>(`${this.wbsReferenceDataURI}/wbs/updateTags`, bodyRequest);
  }
}
