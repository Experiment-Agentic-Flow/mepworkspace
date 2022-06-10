import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { Observable, throwError } from 'rxjs';
import { catchError, take } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { ApplicationSettingsConfigService } from '../config/application-settings-config.service';
import { ApplicationSettingsConfig } from '../config/application-settings.config';

@Injectable({
  providedIn: 'root',
})
export class CompanySettingsService {
  serviceURI: string;
  constructor(
    @Inject(ApplicationSettingsConfigService) private env: ApplicationSettingsConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) {
    this.serviceURI = this.env.applicationSettingsURI + '/companydata';
  }

  getCompanySettings(): Observable<CompanySettings> {
    return this.httpClient
      .get<CompanySettings>(this.serviceURI)
      .pipe(catchError((error) => this.handleError('get Company Settings', error)));
  }

  saveCompanySettings(settings: CompanySettings): Observable<CompanySettings> {
    return this.httpClient
      .post<CompanySettings>(this.serviceURI, settings)
      .pipe(catchError((error) => this.handleError('save Company Settings', error, !settings.isEditMode)));
  }

  private handleError(operation, error, displayToast = true): Observable<any> {
    if (displayToast) {
      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    }
    return throwError(error);
  }
}
