import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { map, take, switchMap } from 'rxjs/operators';
import { PersistConfigService } from '../../../config/services/persist-config.service';
import { LogsFacade } from '@hcworkspace/logger';
import { LicenseFacade } from '../../license/license.facade';
import { Estimate, DuplicateEstimateViewModel, PersistConfig, DrawingView, UniqueTakeoffs } from '@hcworkspace/data-models/estimate-models';


@Injectable({
  providedIn: 'root'
})

export class RestEstimateService {
  private useV2: boolean = this.env.useTakeoffV2;
  private isUkLicense: boolean;

  constructor(@Inject(PersistConfigService) private env: PersistConfig, private httpClient: HttpClient,
    private logsFacade: LogsFacade, private licenseFacade: LicenseFacade) {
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

  getUniqueTakeoffForUkEstimate(estimateId: string): Observable<UniqueTakeoffs[]> {
    this.licenseFacade.isUkLicenseFlag$.pipe(take(1)).subscribe(result => this.isUkLicense = result);

    if(this.isUkLicense) {
      if(this.useV2) {
        return this.httpClient.get<UniqueTakeoffs[]>(this.env.takeoffV2_URI + '/takeoff/getuniquetakeoff/' + estimateId);
      } else {
        return this.httpClient.get<UniqueTakeoffs[]>(this.env.takeoffURI + '/takeoff/getuniquetakeoff/' + estimateId);
      }
    }
  }

  transferEstimateToContractManagement(estimateId: string): Observable<boolean> {
    return this.httpClient.post<boolean>(this.env.contractManagementURI + '/honeycomb/estimates/' + estimateId, null);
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
