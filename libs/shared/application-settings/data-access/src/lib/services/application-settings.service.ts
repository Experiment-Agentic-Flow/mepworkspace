import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { ApplicationSettingsConfigService } from '../config/application-settings-config.service';
import { ApplicationSettingsConfig } from '../config/application-settings.config';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsService {
  serviceURI: string;
  constructor(
    @Inject(ApplicationSettingsConfigService) private env: ApplicationSettingsConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) {
    this.serviceURI = this.env.applicationSettingsURI + '/companydata';
  }

  getApplicationSettings(): Observable<ApplicationSettings> {
    return this.httpClient
      .get<ApplicationSettings>(this.serviceURI)
      .pipe(catchError((error) => this.handleError('get Application Settings', error)));
  }

  saveApplicationSettings(settings: ApplicationSettings): Observable<ApplicationSettings> {
    console.log('ApplicationSettingsService', 'saveApplicationSettings', settings);
    return this.httpClient
      .post<ApplicationSettings>(this.serviceURI, settings)
      .pipe(catchError((error) => this.handleError('save Application Settings', error, !settings.isEditMode)));
  }

  private handleError(operation, error, displayToast = true): Observable<any> {
    console.log('ApplicationSettingsService', 'handleError', operation, error);
    if (displayToast) {
      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    }
    return throwError(error);
  }
}
