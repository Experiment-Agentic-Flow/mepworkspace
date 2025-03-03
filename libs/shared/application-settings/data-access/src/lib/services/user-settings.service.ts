import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { UserData } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { APPLICATION_SETTINGS_BASE_URI } from '@hcworkspace/shared/application-settings/tokens';

@Injectable({
  providedIn: 'root',
})
export class UserSettingsService {
  constructor(
    @Inject(APPLICATION_SETTINGS_BASE_URI) private applicationSettingsBaseURI,
    private httpClient: HttpClient
  ) {}

  // User Data
  getUserData(): Observable<UserData> {
    return this.httpClient
      .get<UserData>(this.applicationSettingsBaseURI + '/userdata');
  }

  saveUserData(data: UserData): Observable<UserData> {
    return this.httpClient
      .post<UserData>(this.applicationSettingsBaseURI + '/userdata', data);
  }

  // User App Data
  getUserAppData(): Observable<UserData> {
    return this.httpClient
      .get<UserData>(this.applicationSettingsBaseURI + '/userappdata');
  }

  saveUserAppData(data: UserData): Observable<UserData> {
    return this.httpClient
      .post<UserData>(this.applicationSettingsBaseURI + '/userappdata', { value: data });
  }
}
