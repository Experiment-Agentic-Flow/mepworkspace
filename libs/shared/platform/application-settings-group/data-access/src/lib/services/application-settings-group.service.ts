import { Inject, Injectable } from '@angular/core';
import { ApplicationSettingsGroupConfig } from '../config/application-settings-group.config';
import { HttpClient } from '@angular/common/http';
import { ApplicationSettingsGroup } from '../models/application-settings-group.model';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsGroupService {
  private applicationSettingsGroupURI: string;

  constructor(
    @Inject(ApplicationSettingsGroupConfig) private applicationSettingsGroupConfig: ApplicationSettingsGroupConfig,
    private httpClient: HttpClient
  ) {
    this.applicationSettingsGroupURI = this.applicationSettingsGroupConfig.applicationSettingsURI + '/SettingsGroup';
  }

  getAllApplicationSettingsGroups(groupKey: string) {
    return this.httpClient
      .get<ApplicationSettingsGroup[]>(`${this.applicationSettingsGroupURI}/${groupKey}/list`)
      .pipe(catchError((error) => throwError(error)));
  }

  saveApplicationSettingsGroup(groupKey: string, settingsGroup: ApplicationSettingsGroup) {
    return this.httpClient
      .post<ApplicationSettingsGroup>(`${this.applicationSettingsGroupURI}/${groupKey}`, settingsGroup)
      .pipe(catchError((error) => throwError(error)));
  }

  getApplicationSettingById(groupKey: string, id: string) {
    return this.httpClient
      .get<ApplicationSettingsGroup>(`${this.applicationSettingsGroupURI}/${groupKey}/${id}`)
      .pipe(catchError((error) => throwError(error)));
  }

  updateApplicationSettingById(groupKey: string, id: string, propertyPath: string, value: any) {
    return this.httpClient
      .post<ApplicationSettingsGroup>(`${this.applicationSettingsGroupURI}/${groupKey}/${id}/update`, { propertyKey: propertyPath, propertyValue: value })
      .pipe(catchError((error) => throwError(error)));
  }

  deleteApplicationSettingById(groupKey: string, id: string) {
    return this.httpClient
      .delete<boolean>(`${this.applicationSettingsGroupURI}/${groupKey}/${id}`)
      .pipe(catchError((error) => throwError(error)));
  }

  isApplicationSettingsGroupExists(groupKey: string) {
    return this.httpClient
      .get<boolean>(`${this.applicationSettingsGroupURI}/${groupKey}/isgroupexists`)
      .pipe(catchError((error) => throwError(error)));
  }
}
