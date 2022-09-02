import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { DrawingView } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesConfig } from '../config/estimates.config';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';

@Injectable({
  providedIn: 'root',
})
export class EstimateService {
  constructor(@Inject(HcuiEstimatesConfig) private env: HcuiEstimatesConfig, private httpClient: HttpClient) {}

  getEstimates(): Observable<HcuiEstimate[]> {
    return this.httpClient.get<HcuiEstimate[]>(this.env.estimateURI + '/list');
  }

  getEstimate(estimateId): Observable<HcuiEstimate> {
    return this.httpClient.get<HcuiEstimate>(`${this.env.estimateURI}/${estimateId}`);
  }

  getFirstDrawingForEstimate(estimateId: string) {
    return this.httpClient
      .get<[{ estimateId: string; thumbnailPath: string; rotation: number }]>(
        `${this.env.drawingsURI}/drawing/list/${estimateId}/1`
      )
      .pipe(
        map((drawings) => (drawings.length > 0 ? drawings[0] : { estimateId, thumbnailPath: null, rotation: null }))
      );
  }

  getThumbNails(payload: string[]): Observable<DrawingView[]> {
    return this.httpClient.post<DrawingView[]>(this.env.drawingsURI + '/drawing/list', payload);
  }

  createEstimate(estimate: Estimate): Observable<HcuiEstimate> {
    return this.httpClient.post<HcuiEstimate>(this.env.estimateURI, estimate);
  }

  deleteEstimate(estimateId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.env.estimateURI + '/' + estimateId);
  }

  saveEstimates(estimates: Estimate[]): Observable<HcuiEstimate[]> {
    return this.httpClient.put<HcuiEstimate[]>(this.env.estimateURI, estimates);
  }

  getUOMList() {
    return uomListOfValues;
  }

  saveConfigureMaterialsandItemsSeed() {
    return this.httpClient
      .get(this.env.systemURI + '/setupTenantSystems')
      .pipe
      //catchError(this.handleError('saveConfigureMaterialsandItemsSeed', null))
      ();
  }
}

export class UOMLookups {
  Name: string;
}

const uomListOfValues: UOMLookups[] = [
  {
    Name: 'US customary units (feet, inches)',
  },
  {
    Name: 'Metric (centimeters, meters)',
  },
];
