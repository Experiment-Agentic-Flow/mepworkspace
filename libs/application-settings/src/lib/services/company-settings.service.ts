import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { CompanySettings, PersistConfig } from '@hcworkspace/data-models/estimate-models';
import { Observable, throwError } from 'rxjs';
import { PersistConfigService } from '../../../../persist/src/lib/config/services/persist-config.service';
import { catchError, take } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { LicenseFacade } from '../../../../persist/src/lib/+state/license/license.facade';

@Injectable({
  providedIn: 'root'
})
export class CompanySettingsService {
  serviceURI: string;
  constructor(
    @Inject(PersistConfigService) private env: PersistConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade,
    private licenseFacade: LicenseFacade
  ) {
    this.serviceURI = this.env.companySettingsURI + '/companysettings/';
  }

  getCompanySettings(accountId: string): Observable<CompanySettings> {
    this.licenseFacade.featureAppSettings$.pipe(take(1)).subscribe(isFlagAvailable => {
      if (isFlagAvailable) {
        this.serviceURI = this.env.applicationSettingsURI + '/companydata/';
      }
    });
    return this.httpClient
      .get<CompanySettings>(this.serviceURI + accountId)
      .pipe(catchError(error => this.handleError('get Company Settings', error)));
  }

  addCompanySettings(settings: CompanySettings): Observable<CompanySettings> {
    this.licenseFacade.featureAppSettings$.pipe(take(1)).subscribe(isFlagAvailable => {
      if (isFlagAvailable) {
        this.serviceURI = this.env.applicationSettingsURI + '/companydata/';
      }
    });
    return this.httpClient
      .post<CompanySettings>(this.serviceURI, settings)
      .pipe(catchError(error => this.handleError('save Company Settings', error)));
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
