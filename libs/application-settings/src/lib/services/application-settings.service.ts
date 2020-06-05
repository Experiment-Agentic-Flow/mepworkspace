import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { CompanySettings, SettingsService, CreateSettingsService } from '@hcworkspace/data-models/estimate-models';
import { Observable, throwError } from 'rxjs';
import { catchError, take } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { ApplicationSettingsConfigService } from '../config/application-settings-config.service';
import { ApplicationSettingsConfig } from '../config/application-settings.config';
import { AppSettingsStateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root'
})
export class ApplicationSettingsService {
  serviceURI: string;
  constructor(
    @Inject(ApplicationSettingsConfigService) private env: ApplicationSettingsConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade,
    private appSettingsStateService: AppSettingsStateService
  ) {
    this.serviceURI = this.env.companySettingsURI + '/companysettings/';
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
      .post<CompanySettings>(this.serviceURI, settings)
      .pipe(catchError(error => this.handleError('save Company Settings', error)));
  }

  // User Data
  getUserData(): Observable<SettingsService> {
    return this.httpClient
      .get<SettingsService>(this.env.companySettingsURI + '/userdata')
      .pipe(catchError(error => this.handleError('get User Data', error)));
  }

  saveUserData(data: SettingsService): Observable<SettingsService> {
    return this.httpClient
      .post<SettingsService>(this.env.companySettingsURI + '/userdata', data)
      .pipe(catchError(error => this.handleError('save User Data', error)));
  }

  // User App Data
  getUserAppData(): Observable<SettingsService> {
    return this.httpClient
      .get<SettingsService>(this.env.companySettingsURI + '/userappdata')
      .pipe(catchError(error => this.handleError('get User App Data', error)));
  }

  saveUserAppData(data: CreateSettingsService | SettingsService): Observable<SettingsService> {
    return this.httpClient
      .post<SettingsService>(this.env.companySettingsURI + '/userappdata', data)
      .pipe(catchError(error => this.handleError('save User App Data', error)));
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
