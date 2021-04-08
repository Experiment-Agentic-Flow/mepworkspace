import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { Observable, throwError} from 'rxjs';
import { catchError, take } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { ApplicationSettingsConfigService } from '../config/application-settings-config.service';
import { ApplicationSettingsConfig } from '../config/application-settings.config';

@Injectable({
  providedIn: 'root'
})
export class CompanySettingsService {
  serviceURI: string;
  constructor(
    @Inject(ApplicationSettingsConfigService) private env: ApplicationSettingsConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) {
    this.serviceURI = this.env.applicationSettingsURI + '/companydata/';
  }

  getCompanySettings(accountId: string): Observable<CompanySettings> {
    return this.httpClient
      .get<CompanySettings>(this.serviceURI + accountId)
      .pipe(catchError(error => this.handleError('get Company Settings', error)));
  }

  saveCompanySettings(settings: CompanySettings): Observable<CompanySettings> {
    const headers = settings.isEditMode ? { headers: { "No-Toast-On-Error" : "true" }} : {} ;

    return this.httpClient
      .post<CompanySettings>(this.serviceURI, settings, headers)
      .pipe(catchError(error => this.handleError('save Company Settings', error, !settings.isEditMode)));
  }

  private handleError(operation, error, displayToast = true): Observable<any> {
    console.error(error);
    if (displayToast) {
      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    }
    return throwError(error);
  }
}
