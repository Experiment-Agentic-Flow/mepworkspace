import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { APPLICATION_SETTINGS_BASE_URI } from '@hcworkspace/shared/application-settings/tokens';
import { UserSettingsConfig } from '../config/user-settings.config';

@Injectable({
  providedIn: 'root',
})
export class UserSettingsService {
  constructor(
    @Inject(APPLICATION_SETTINGS_BASE_URI) private applicationSettingsBaseURI,
    private userSettingsConfig: UserSettingsConfig,
    private httpClient: HttpClient
  ) {}

  getUserAppAndCustomerData() {
    const headers = this.getHeaders();
    return this.httpClient.get<{ value: Record<string, any> }>(
      this.applicationSettingsBaseURI + '/userAppAndCustomerData',
      { headers }
    );
  }

  saveUserAppAndCustomerData(data: Record<string, any>) {
    const headers = this.getHeaders();
    return this.httpClient.post<Record<string, any>>(
      this.applicationSettingsBaseURI + '/userAppAndCustomerData',
      { value: data },
      { headers }
    );
  }

  updateUserAppAndCustomerData(propertyKey: string, propertyValue: any) {
    const headers = this.getHeaders();
    return this.httpClient.post<{
      value: Record<string, any>;
    }>(this.applicationSettingsBaseURI + '/userAppAndCustomerData/update', { propertyKey, propertyValue }, { headers });
  }

  private getHeaders() {
    return new HttpHeaders().set('X-Application', this.userSettingsConfig.applicationId);
  }
}
