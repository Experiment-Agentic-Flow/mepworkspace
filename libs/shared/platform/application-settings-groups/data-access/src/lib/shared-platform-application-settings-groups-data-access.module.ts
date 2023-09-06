import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApplicationSettingsGroupsConfig } from './config/application-settings-groups.config';

@NgModule({
  imports: [CommonModule],
})
export class SharedPlatformApplicationSettingsGroupsDataAccessModule {
  static forRoot(
    config: ApplicationSettingsGroupsConfig
  ): ModuleWithProviders<SharedPlatformApplicationSettingsGroupsDataAccessModule> {
    return {
      ngModule: SharedPlatformApplicationSettingsGroupsDataAccessModule,
      providers: [{ provide: ApplicationSettingsGroupsConfig, useValue: config }],
    };
  }
}
