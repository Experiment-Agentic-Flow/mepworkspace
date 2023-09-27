import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApplicationSettingsGroupConfig } from './config/application-settings-group.config';

@NgModule({
  imports: [CommonModule],
})
export class SharedPlatformApplicationSettingsGroupDataAccessModule {
  static forRoot(
    config: ApplicationSettingsGroupConfig
  ): ModuleWithProviders<SharedPlatformApplicationSettingsGroupDataAccessModule> {
    return {
      ngModule: SharedPlatformApplicationSettingsGroupDataAccessModule,
      providers: [{ provide: ApplicationSettingsGroupConfig, useValue: config }],
    };
  }
}
