import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { UserData } from '@hcworkspace/data-models/estimate-models';
import { catchError, Observable, throwError } from 'rxjs';
import { APPLICATION_SETTINGS_BASE_URI } from '@hcworkspace/shared/application-settings/tokens';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Injectable({
  providedIn: 'root',
})
export class UserSettingsService {
  constructor(
    @Inject(APPLICATION_SETTINGS_BASE_URI) private applicationSettingsBaseURI,
    private httpClient: HttpClient,
    private mepToastService: MepToastService
  ) {}

  // User Data
  getUserData(): Observable<UserData> {
    return this.httpClient
      .get<UserData>(this.applicationSettingsBaseURI + '/userdata')
      .pipe(catchError((error) => this.handleError(error)));
  }

  saveUserData(data: UserData): Observable<UserData> {
    return this.httpClient
      .post<UserData>(this.applicationSettingsBaseURI + '/userdata', data)
      .pipe(catchError((error) => this.handleError(error)));
  }

  // User App Data
  getUserAppData(): Observable<UserData> {
    return this.httpClient
      .get<UserData>(this.applicationSettingsBaseURI + '/userappdata')
      .pipe(catchError((error) => this.handleError(error)));
  }

  saveUserAppData(data: UserData): Observable<UserData> {
    return this.httpClient
      .post<UserData>(this.applicationSettingsBaseURI + '/userappdata', { value: data })
      .pipe(catchError((error) => this.handleError(error)));
  }

  private handleError(error): Observable<any> {
    this.mepToastService.error('Something went wrong. Please try again later.');
    return throwError(() => error);
  }
  
}
