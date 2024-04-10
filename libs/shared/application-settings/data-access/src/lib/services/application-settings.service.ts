import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { APPLICATION_SETTINGS_BASE_URI } from '@hcworkspace/shared/application-settings/tokens';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsService {
  serviceURI: string;
  constructor(
    @Inject(APPLICATION_SETTINGS_BASE_URI) private applicationSettingsBaseURI,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) {
    this.serviceURI = this.applicationSettingsBaseURI + '/companydata';
  }

  getApplicationSettings(): Observable<ApplicationSettings> {
    return this.httpClient
      .get<ApplicationSettings>(this.serviceURI)
      .pipe(catchError((error) => this.handleError('get Application Settings', error)));
  }

  saveApplicationSettings(settings: ApplicationSettings): Observable<ApplicationSettings> {
    return this.httpClient
      .post<ApplicationSettings>(this.serviceURI, settings)
      .pipe(catchError((error) => this.handleError('save Application Settings', error, !settings.isEditMode)));
  }

  private handleError(operation, error, displayToast = true): Observable<any> {
    if (displayToast) {
      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    }
    return throwError(error);
  }
}
