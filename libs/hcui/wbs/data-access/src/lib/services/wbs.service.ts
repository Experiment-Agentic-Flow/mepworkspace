import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { HttpClient } from '@angular/common/http';
import { WBS_REFERENCE_DATA_BASE_URI } from '@hcworkspace/hcui/wbs/tokens';
import { WbsForEstimate } from '../models/wbsForEstimate';

@Injectable({
  providedIn: 'root'
})
export class WbsService {
  constructor(@Inject(WBS_REFERENCE_DATA_BASE_URI) private wbsReferenceDataURI: string, private httpClient: HttpClient) {}

  loadReferenceData(): Observable<WbsReferenceData[]> {
    return this.httpClient.get<WbsReferenceData[]>(this.wbsReferenceDataURI + '/referencedata');
  }

  createEstimateWbs(wbsEstimateFilter: any): Observable<WbsForEstimate[]> {
    return this.httpClient.post<WbsForEstimate[]>(`${this.wbsReferenceDataURI}/referencedata/estimatewbs`, wbsEstimateFilter);
  }
}
