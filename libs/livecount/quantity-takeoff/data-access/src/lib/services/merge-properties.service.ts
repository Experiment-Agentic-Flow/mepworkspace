import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { MergePropertiesDetail } from '@hcworkspace/livecount/quantity-takeoff/model';

@Injectable({
  providedIn: 'root',
})
export class MergePropertiesService {
  constructor(
    @Inject(QUANTITY_TAKEOFF_BASE_URI) private quantityTakeoffBaseURI: string,
    private httpClient: HttpClient
  ) {}

  loadMergedProperties(jobId: string): Observable<MergePropertiesDetail[]> {
    const params = new HttpParams().set('jobId', jobId);
    return this.httpClient.get<MergePropertiesDetail[]>(`${this.quantityTakeoffBaseURI}/mergedProperties`, {
      params,
    });
  }

  saveMergedProperties(mergedProperty: MergePropertiesDetail): Observable<MergePropertiesDetail> {
    return this.httpClient.post<MergePropertiesDetail>(
      `${this.quantityTakeoffBaseURI}/mergedProperties`,
      mergedProperty
    );
  }
}
