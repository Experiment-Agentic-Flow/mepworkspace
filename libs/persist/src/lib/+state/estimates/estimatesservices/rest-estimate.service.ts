import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { PersistConfigService } from '../../../config/services/persist-config.service';
import { PersistConfig } from '../../../config/models/PersistConfig';
import { LogsFacade } from '@hcworkspace/logger';
import { Estimate, DuplicateEstimateViewModel } from '../estimates/models/estimate';
import { DrawingView } from '../estimates/models/thumbnail-model';

@Injectable({
  providedIn: 'root'
})

export class RestEstimateService {

  constructor(@Inject(PersistConfigService) private env: PersistConfig, private httpClient: HttpClient, private logsFacade: LogsFacade) { }

  getEstimates(): Observable<Estimate[]> {
    return this.httpClient.get<Estimate[]>(this.env.estimateURI + '/estimate/list');
  }

  getEstimate(estimateId): Observable<Estimate> {
    return this.httpClient.get<Estimate>(`${this.env.estimateURI}/estimate/${estimateId}`);
  }

  getFirstDrawingForEstimate(estimateId: string) {
    return this.httpClient.get<[{ estimateId: string, thumbnailPath: string, rotation: number }]>(`${this.env.drawingsURI}/drawing/list/${estimateId}/1`).pipe(
      map(drawings => drawings.length > 0 ? drawings[0] : { estimateId, thumbnailPath: null, rotation: null })
    );
  }

  getThumbNails(payload: string[]) : Observable<DrawingView[]> {
    return this.httpClient.post<DrawingView[]>(this.env.drawingsURI + '/drawing/list', payload  );
  }


  createEstimate(estimate: Estimate): Observable<Estimate> {
    return this.httpClient.post<Estimate>(this.env.estimateURI + '/estimate', estimate);
  }

  deleteEstimate(estimateId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.env.estimateURI + '/estimate/' + estimateId);
  }

  saveEstimates(estimates: Estimate[]): Observable<Estimate[]> {
    return this.httpClient.put<Estimate[]>(this.env.estimateURI + '/estimate', estimates);
  }

  duplicateEstimate(estimate: DuplicateEstimateViewModel): Observable<Estimate> {
    return this.httpClient.post<Estimate>(this.env.estimateURI + '/estimate/duplicate', estimate);
  }

  getUOMList() {
    return uomListOfValues;
  }

  saveConfigureMaterialsandItemsSeed() {
    return this.httpClient.get(this.env.estimateURI + '/system/setupTenantSystems').pipe(
      //catchError(this.handleError('saveConfigureMaterialsandItemsSeed', null))
      );
  }
}

export class UOMLookups {
  Name: string;
}

const uomListOfValues: UOMLookups[] = [{
  'Name': 'US customary units (feet, inches)'
}, {

  'Name': 'Metric (centimeters, meters)'
}];
