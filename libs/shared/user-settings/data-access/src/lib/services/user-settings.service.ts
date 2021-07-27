import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { UserAppData } from '@hcworkspace/data-models/estimate-models';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { UserSettingsConfig } from '../config/user-settings.config';

@Injectable({
  providedIn: 'root'
})
export class UserSettingsService {
  constructor(
    private userSettingsConfig: UserSettingsConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) { }

  getUserAppAndCustomerData(): Observable<UserAppData> {
    const headers = new HttpHeaders().set("X-Application", this.userSettingsConfig.applicationId);
    return this.httpClient
      .get<UserAppData>(this.userSettingsConfig.applicationSettingsURI + '/userappandcustomerdata', { headers })
      .pipe(catchError(error => this.handleError('get User App & Customer Data', error)));
  }

  saveUserAppAndCustomerData(data: UserAppData): Observable<UserAppData> {
    const headers = new HttpHeaders().set("X-Application", this.userSettingsConfig.applicationId);
    return this.httpClient
      .post<UserAppData>(this.userSettingsConfig.applicationSettingsURI + '/userappandcustomerdata', { value: data }, { headers })
      .pipe(catchError(error => this.handleError('save User App & Customer Data', error)));
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
