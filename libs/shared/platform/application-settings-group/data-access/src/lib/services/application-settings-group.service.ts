import { Inject, Injectable, Optional } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ApplicationSettingsGroup } from '../models/application-settings-group.model';
import { APPLICATION_SETTINGS_BASE_URI } from '@hcworkspace/shared/application-settings/tokens';
import { ENVIRONMENT_APPLICATION_ID } from '@hcworkspace/shared/platform/tokens';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsGroupService {
  private applicationSettingsGroupURI: string;
  private requestOptions: { headers: Record<string, string> };

  constructor(
    @Inject(APPLICATION_SETTINGS_BASE_URI) private applicationSettingsBaseURI,
    private httpClient: HttpClient,
    @Optional() @Inject(ENVIRONMENT_APPLICATION_ID) private readonly applicationId: string | null
  ) {
    this.applicationSettingsGroupURI = this.applicationSettingsBaseURI + '/SettingsGroup';
    this.requestOptions = { headers: { 'X-Application': this.applicationId ?? '' } };
  }

  getAllApplicationSettingsGroups(groupKey: string) {
    return this.httpClient
      .get<ApplicationSettingsGroup[]>(`${this.applicationSettingsGroupURI}/${groupKey}/list`, this.requestOptions)
      .pipe(catchError((error) => throwError(error)));
  }

  saveApplicationSettingsGroup(groupKey: string, settingsGroup: ApplicationSettingsGroup) {
    return this.httpClient
      .post<ApplicationSettingsGroup>(
        `${this.applicationSettingsGroupURI}/${groupKey}`,
        settingsGroup,
        this.requestOptions
      )
      .pipe(catchError((error) => throwError(error)));
  }

  getApplicationSettingById(groupKey: string, id: string) {
    return this.httpClient
      .get<ApplicationSettingsGroup>(`${this.applicationSettingsGroupURI}/${groupKey}/${id}`, this.requestOptions)
      .pipe(catchError((error) => throwError(error)));
  }

  updateApplicationSettingById(groupKey: string, id: string, propertyPath: string, value: any) {
    return this.httpClient
      .post<ApplicationSettingsGroup>(
        `${this.applicationSettingsGroupURI}/${groupKey}/${id}/update`,
        {
          propertyKey: propertyPath,
          propertyValue: value,
        },
        this.requestOptions
      )
      .pipe(catchError((error) => throwError(error)));
  }

  deleteApplicationSettingById(groupKey: string, id: string) {
    return this.httpClient
      .delete<boolean>(`${this.applicationSettingsGroupURI}/${groupKey}/${id}`, this.requestOptions)
      .pipe(catchError((error) => throwError(error)));
  }

  isApplicationSettingsGroupExists(groupKey: string) {
    return this.httpClient
      .get<boolean>(`${this.applicationSettingsGroupURI}/${groupKey}/isgroupexists`, this.requestOptions)
      .pipe(catchError((error) => throwError(error)));
  }
}
