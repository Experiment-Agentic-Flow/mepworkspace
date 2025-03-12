import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { UserSettingsData } from '@hcworkspace/shared/platform/user-settings-model';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { UserSettingsConfig } from '../config/user-settings.config';
import { APPLICATION_SETTINGS_BASE_URI } from '@hcworkspace/shared/application-settings/tokens';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Injectable({
  providedIn: 'root',
})
export class UserSettingsService {
  constructor(
    @Inject(APPLICATION_SETTINGS_BASE_URI) private applicationSettingsBaseURI,
    private userSettingsConfig: UserSettingsConfig,
    private httpClient: HttpClient,
    private mepToastService: MepToastService
  ) {}

  getUserAppAndCustomerData() {
    const headers = this.getHeaders();
    return this.httpClient.get<{ value: UserSettingsData }>(
      this.applicationSettingsBaseURI + '/userappandcustomerdata',
      { headers }
    );
  }

  saveUserAppAndCustomerData(data: UserSettingsData): Observable<UserSettingsData> {
    const headers = this.getHeaders();
    return this.httpClient
      .post<UserSettingsData>(
        this.applicationSettingsBaseURI + '/userappandcustomerdata',
        { value: data },
        { headers }
      )
      .pipe(catchError((error) => this.handleError('save User App & Customer Data', error)));
  }

  updateUserAppAndCustomerData(propertyPath: string, data: any): Observable<UserSettingsData> {
    const headers = this.getHeaders();
    return this.httpClient
      .post<UserSettingsData>(
        this.applicationSettingsBaseURI + '/userappandcustomerdata/update',
        { propertyKey: propertyPath, propertyValue: data },
        { headers }
      )
      .pipe(catchError((error) => this.handleError('update User App & Customer Data', error)));
  }

  private getHeaders() {
    return new HttpHeaders().set('X-Application', this.userSettingsConfig.applicationId);
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.mepToastService.error('Something went wrong. Please try again later.');
    return throwError(error);
  }
}
