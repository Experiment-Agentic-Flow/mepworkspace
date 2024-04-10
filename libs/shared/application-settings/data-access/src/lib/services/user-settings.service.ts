import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { UserData } from '@hcworkspace/data-models/estimate-models';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { APPLICATION_SETTINGS_BASE_URI } from '@hcworkspace/shared/application-settings/tokens';

@Injectable({
  providedIn: 'root',
})
export class UserSettingsService {
  constructor(
    @Inject(APPLICATION_SETTINGS_BASE_URI) private applicationSettingsBaseURI,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) {}

  // User Data
  getUserData(): Observable<UserData> {
    return this.httpClient
      .get<UserData>(this.applicationSettingsBaseURI + '/userdata')
      .pipe(catchError((error) => this.handleError('get User Data', error)));
  }

  saveUserData(data: UserData): Observable<UserData> {
    return this.httpClient
      .post<UserData>(this.applicationSettingsBaseURI + '/userdata', data)
      .pipe(catchError((error) => this.handleError('save User Data', error)));
  }

  // User App Data
  getUserAppData(): Observable<UserData> {
    return this.httpClient
      .get<UserData>(this.applicationSettingsBaseURI + '/userappdata')
      .pipe(catchError((error) => this.handleError('get User App Data', error)));
  }

  saveUserAppData(data: UserData): Observable<UserData> {
    return this.httpClient
      .post<UserData>(this.applicationSettingsBaseURI + '/userappdata', { value: data })
      .pipe(catchError((error) => this.handleError('save User App Data', error)));
  }

  private handleError(operation, error): Observable<any> {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
