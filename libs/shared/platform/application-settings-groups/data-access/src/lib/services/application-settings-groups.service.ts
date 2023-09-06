import { Inject, Injectable } from '@angular/core';
import { ApplicationSettingsGroupsConfig } from '../config/application-settings-groups.config';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsGroupsService {
  public applicationSettingsURI: string;

  constructor(
    @Inject(ApplicationSettingsGroupsConfig) private applicationSettingsGroupsConfig: ApplicationSettingsGroupsConfig
  ) {
    this.applicationSettingsURI = this.applicationSettingsGroupsConfig.applicationSettingsURI;
  }
}
