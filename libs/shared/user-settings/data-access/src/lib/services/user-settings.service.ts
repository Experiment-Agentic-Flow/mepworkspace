import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { UserData, UserAppData, SymbolPointIds } from '@hcworkspace/data-models/estimate-models';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { UserSettingsConfigService } from '../config/user-settings-config.service';
import { UserSettingsConfig } from '../config/user-settings.config';

@Injectable({
  providedIn: 'root'
})
export class UserSettingsService {
  constructor(
    @Inject(UserSettingsConfigService) private env: UserSettingsConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) { }

  getUserAppAndCustomerData(): Observable<UserAppData> {
    const headers = new HttpHeaders().set("X-Application", this.env.applicationId);
    return this.httpClient
      .get<UserAppData>(this.env.applicationSettingsURI + '/userappandcompanydata', { headers })
      .pipe(catchError(error => this.handleError('get User App & Customer Data', error)));
  }

  saveUserAppAndCustomerData(data: UserAppData): Observable<UserAppData> {
    const headers = new HttpHeaders().set("X-Application", this.env.applicationId);
    return this.httpClient
      .post<UserAppData>(this.env.applicationSettingsURI + '/userappandcompanydata', { value: data }, { headers })
      .pipe(catchError(error => this.handleError('save User App & Customer Data', error)));
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
