import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { SettingsServiceConfigService } from '../config/settings-service-configuration-service';
import { SettingsServiceConfig } from '../config/settings-service-config';
import { SettingsServiceDto, CreateSettingsServiceDto } from '../models/settings-service-dto';

@Injectable({
  providedIn: 'root'
})
export class SettingsService {

  constructor(
    @Inject(SettingsServiceConfigService) private env: SettingsServiceConfig,
    private httpClient: HttpClient) {
  }

  getUserData(): Observable<SettingsServiceDto> {
    return this.httpClient.get<SettingsServiceDto>(this.env.settingsServiceURI + `/userdata`);
  }

  saveUserData(data: SettingsServiceDto): Observable<SettingsServiceDto> {
    return this.httpClient.post<SettingsServiceDto>(this.env.settingsServiceURI + '/userdata', data);
  }

  getUserAppData(): Observable<SettingsServiceDto> {
    return this.httpClient.get<SettingsServiceDto>(this.env.settingsServiceURI + `/userappdata`);
  }

  saveUserAppData(data: CreateSettingsServiceDto | SettingsServiceDto): Observable<SettingsServiceDto> {
    return this.httpClient.post<SettingsServiceDto>(this.env.settingsServiceURI + '/userappdata', data);
  }
}
