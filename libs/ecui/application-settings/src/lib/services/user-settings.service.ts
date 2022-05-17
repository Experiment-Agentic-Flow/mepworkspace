import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApplicationSettingsConfigService } from '../config/application-settings-config.service';
import { ApplicationSettingsConfig } from '../config/application-settings.config';
import { UserData } from '../models/company-settings.model';

@Injectable({
  providedIn: 'root'
})
export class UserSettingsService {
  constructor(
    @Inject(ApplicationSettingsConfigService) private env: ApplicationSettingsConfig,
    private httpClient: HttpClient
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
  getUserAppData(): Observable<UserData> {
    return this.httpClient
      .get<UserData>(this.env.applicationSettingsURI + '/userappdata')
      .pipe(catchError(error => this.handleError('get User App Data', error)));
  }

  saveUserAppData(data: UserData): Observable<UserData> {
    return this.httpClient
      .post<UserData>(this.env.applicationSettingsURI + '/userappdata', data)
      .pipe(catchError(error => this.handleError('save User App Data', error)));
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
   // this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
