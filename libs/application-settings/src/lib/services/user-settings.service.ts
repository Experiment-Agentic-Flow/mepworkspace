import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { UserData, UserAppData, SymbolPointIds } from '@hcworkspace/data-models/estimate-models';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { ApplicationSettingsConfigService } from '../config/application-settings-config.service';
import { ApplicationSettingsConfig } from '../config/application-settings.config';

@Injectable({
  providedIn: 'root'
})
export class UserSettingsService {
  constructor(
    @Inject(ApplicationSettingsConfigService) private env: ApplicationSettingsConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) {}

  // User Data
  getUserData(): Observable<UserData> {
    return this.httpClient
      .get<UserData>(this.env.applicationSettingsURI + '/userdata')
      .pipe(catchError(error => this.handleError('get User Data', error)));
  }

  saveUserData(data: UserData): Observable<UserData> {
    return this.httpClient
      .post<UserData>(this.env.applicationSettingsURI + '/userdata', data)
      .pipe(catchError(error => this.handleError('save User Data', error)));
  }

  // User App Data
  getUserAppData(): Observable<UserAppData> {
    return this.httpClient
      .get<UserAppData>(this.env.applicationSettingsURI + '/userappdata')
      .pipe(catchError(error => this.handleError('get User App Data', error)));
  }

  saveUserAppData(data: UserAppData): Observable<UserAppData> {
    return this.httpClient
      .post<UserAppData>(this.env.applicationSettingsURI + '/userappdata', {value:data})
      .pipe(catchError(error => this.handleError('save User App Data', error)));
  }

  getUserAppAndCustomerData(): Observable<UserAppData> {
    return this.httpClient
      .get<UserAppData>(this.env.applicationSettingsURI + '/userappandcompanydata')
      .pipe(catchError(error => this.handleError('get User App & Customer Data', error)));
  }

  saveUserAppAndCustomerData(data: UserAppData): Observable<UserAppData> {
    return this.httpClient
      .post<UserAppData>(this.env.applicationSettingsURI + '/userappandcompanydata', {value:data})
      .pipe(catchError(error => this.handleError('save User App & Customer Data', error)));
  }

  getSelectedSymbolPoints(): Observable<SymbolPointIds>{
    return this.httpClient.get<SymbolPointIds>(this.env.symbolPointsURI + '/UserSetting');
  }

  saveSelectedSymbolPoints(selectedIDs: string[]): Observable<SymbolPointIds>{
    return this.httpClient.post<SymbolPointIds>(this.env.symbolPointsURI + '/UserSetting', {chosenSymbolPointIds: selectedIDs})
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
