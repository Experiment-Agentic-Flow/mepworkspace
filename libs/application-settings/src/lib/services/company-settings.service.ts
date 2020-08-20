import { HttpClient, HttpBackend } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { Observable, throwError } from 'rxjs';
import { catchError, take } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { ApplicationSettingsConfigService } from '../config/application-settings-config.service';
import { ApplicationSettingsConfig } from '../config/application-settings.config';
import { AppSettingsStateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root'
})
export class CompanySettingsService {
  serviceURI: string;
  constructor(
    @Inject(ApplicationSettingsConfigService) private env: ApplicationSettingsConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade,
    private appSettingsStateService: AppSettingsStateService,
    handler: HttpBackend
  ) {
    this.serviceURI = this.env.companySettingsURI + '/companysettings/';

    //Using the HttpBackend to override the http error interceptor to handle toasts
    this.httpClient = new HttpClient(handler);
  }

  getCompanySettings(accountId: string): Observable<CompanySettings> {
    this.appSettingsStateService.featureAppSettings$.pipe(take(1)).subscribe(isFlagAvailable => {
      if (isFlagAvailable) {
        this.serviceURI = this.env.applicationSettingsURI + '/companydata/';
      }
    });
    return this.httpClient
      .get<CompanySettings>(this.serviceURI + accountId)
      .pipe(catchError(error => this.handleError('get Company Settings', error)));
  }

  addCompanySettings(settings: CompanySettings): Observable<CompanySettings> {
    this.appSettingsStateService.featureAppSettings$.pipe(take(1)).subscribe(isFlagAvailable => {
      if (isFlagAvailable) {
        this.serviceURI = this.env.applicationSettingsURI + '/companydata/';
      }
    });
    return this.httpClient
      .post<CompanySettings>(this.serviceURI, settings);
      //I'm letting the effects catch the error instead of handling it here. That enables us to rightly set the isCompanySettingsPending flag to false in the reducer to handle the spinner.
      //.pipe(catchError(error => this.handleError('save Company Settings', error)));
  }

  private handleError(operation, error, displayToast = true): Observable<any> {
    console.error(error);
    if (displayToast) {
      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    }
    return throwError(error);
  }
}
