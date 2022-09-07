import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { UserAppData } from '@hcworkspace/shared/estimating/user-settings/model';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { UserSettingsConfig } from '../config/user-settings.config';

@Injectable({
  providedIn: 'root',
})
export class UserSettingsService {
  constructor(
    private userSettingsConfig: UserSettingsConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) {}

  getUserAppAndCustomerData() {
    const headers = this.getHeaders();
    return this.httpClient.get<{ value: UserAppData }>(
      this.userSettingsConfig.applicationSettingsURI + '/userappandcustomerdata',
      { headers }
    );
  }

  saveUserAppAndCustomerData(data: UserAppData): Observable<UserAppData> {
    const headers = this.getHeaders();
    return this.httpClient
      .post<UserAppData>(
        this.userSettingsConfig.applicationSettingsURI + '/userappandcustomerdata',
        { value: data },
        { headers }
      )
      .pipe(catchError((error) => this.handleError('save User App & Customer Data', error)));
  }

  private getHeaders() {
    return new HttpHeaders().set('X-Application', this.userSettingsConfig.applicationId);
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
