import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { map, take, switchMap } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
// Avoid circular dep from persist LicenseFacade
import { LicenseFacade } from '../../../../../../persist/src/lib/+state/license/license.facade';
import { Estimate, DuplicateEstimateViewModel } from '../models/index';
import { DrawingView } from '@hcworkspace/data-models/estimate-models';
import { EstimatesConfig } from '../config/estimatesConfig';
import { combineLatest } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RestEstimateService {

  constructor(@Inject(EstimatesConfig) private env: EstimatesConfig, private httpClient: HttpClient,
    private logsFacade: LogsFacade, private licenseFacade: LicenseFacade, private applicationSettinsFacade: ApplicationSettingsFacade) {
  }

  getEstimates(): Observable<Estimate[]> {
    return this.httpClient.get<Estimate[]>(this.env.estimateURI + '/list');
  }

  getEstimate(estimateId): Observable<Estimate> {
    return this.httpClient.get<Estimate>(`${this.env.estimateURI}/${estimateId}`);
  }

  getFirstDrawingForEstimate(estimateId: string) {
    return this.httpClient.get<[{ estimateId: string, thumbnailPath: string, rotation: number }]>(`${this.env.drawingsURI}/drawing/list/${estimateId}/1`).pipe(
      map(drawings => drawings.length > 0 ? drawings[0] : { estimateId, thumbnailPath: null, rotation: null })
    );
  }

  getThumbNails(payload: string[]): Observable<DrawingView[]> {
    return this.httpClient.post<DrawingView[]>(this.env.drawingsURI + '/drawing/list', payload);
  }

  createEstimate(estimate: Estimate): Observable<Estimate> {
    return this.licenseFacade.featureScheduleItems$.pipe(
      take(1),
      switchMap(featureScheduleItems => {
        const url = this.env.estimateURI + '?copyJobItems=' + !featureScheduleItems;
        return this.httpClient.post<Estimate>(url, estimate);
      })
    );
  }

  deleteEstimate(estimateId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.env.estimateURI + '/' + estimateId);
  }

  saveEstimates(estimates: Estimate[]): Observable<Estimate[]> {
    return this.httpClient.put<Estimate[]>(this.env.estimateURI, estimates);
  }

  duplicateEstimate(estimate: DuplicateEstimateViewModel): Observable<Estimate> {
    return this.httpClient.post<Estimate>(this.env.estimateURI + '/duplicate', estimate);
  }

  getUOMList() {
    return uomListOfValues;
  }

  saveConfigureMaterialsandItemsSeed() {
    return this.httpClient.get(this.env.systemURI + '/setupTenantSystems').pipe(
      //catchError(this.handleError('saveConfigureMaterialsandItemsSeed', null))
    );
  }


  transferEstimateToContractManagement(estimateId: string): Observable<boolean> {
    return this.httpClient.post<boolean>(this.env.contractManagementURI + '/honeycomb/estimates/' + estimateId, null);
  }

  // similar with hide-systems implementation, but this is for hidding systems in duplicate estimate popup
  // the method from hide systems service takes the region and industry from the previous selected estimate
  checkHideSystems(): Observable<boolean> {
    return combineLatest([
      this.licenseFacade.featureFlagData$,
      this.applicationSettinsFacade.region$,
      this.applicationSettinsFacade.industry$
    ]).pipe(
      map(([featureData, region, industry]) => {
        if (featureData.TruEst_Hide_Systems) {
          if (region === 'UK' || region === 'CH') {
            return true;
          } else if ((region === 'CA' || region === 'US') && industry === 'Electrical') {
            return true;
          }
        }
        return false;
      })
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
