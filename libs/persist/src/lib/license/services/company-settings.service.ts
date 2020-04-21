import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { CompanySettings, PersistConfig } from '@hcworkspace/data-models/estimate-models';
import { Observable, throwError } from 'rxjs';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { LicenseFacade } from '../../+state/license/license.facade';

@Injectable({
  providedIn: 'root'
})
export class CompanySettingsService {
  isAppSettingsFeature: boolean;
  settingsServiceURI: string;
  constructor(
    @Inject(PersistConfigService) private env: PersistConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade,
    private licenseFacade: LicenseFacade
  ) {
    this.licenseFacade.featureAppSettings$.subscribe(isAvailable => (this.isAppSettingsFeature = isAvailable));

    this.settingsServiceURI = this.env.companySettingsURI;
    if (this.isAppSettingsFeature) {
      this.settingsServiceURI = this.env.applicationSettingsURI;
    }
  }

  getCompanySettings(accountId: string): Observable<CompanySettings> {
    return this.httpClient
      .get<CompanySettings>(this.env.companySettingsURI + '/companysettings/' + accountId)
      .pipe(catchError(error => this.handleError('get Company Settings', error)));
  }

  addCompanySettings(settings: CompanySettings): Observable<CompanySettings> {
    return this.httpClient
      .post<CompanySettings>(this.env.companySettingsURI + '/companysettings/', settings)
      .pipe(catchError(error => this.handleError('save Company Settings', error)));
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
