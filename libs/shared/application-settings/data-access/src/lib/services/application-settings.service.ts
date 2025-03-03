import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { APPLICATION_SETTINGS_BASE_URI } from '@hcworkspace/shared/application-settings/tokens';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsService {
  serviceURI: string;
  constructor(
    @Inject(APPLICATION_SETTINGS_BASE_URI) private applicationSettingsBaseURI,
    private httpClient: HttpClient
  ) {
    this.serviceURI = this.applicationSettingsBaseURI + '/companydata';
  }

  getApplicationSettings(): Observable<ApplicationSettings> {
    return this.httpClient
      .get<ApplicationSettings>(this.serviceURI);
  }

  saveApplicationSettings(settings: ApplicationSettings): Observable<ApplicationSettings> {
    return this.httpClient
      .post<ApplicationSettings>(this.serviceURI, settings);
  }
}
