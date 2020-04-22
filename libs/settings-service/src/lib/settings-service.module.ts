import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsServiceConfig } from './config/settings-service-config';
import { SettingsServiceConfigService } from './config/settings-service-configuration-service';
@NgModule({
  imports: [CommonModule]
})
export class SettingsServiceModule {
  static forRoot(config: SettingsServiceConfig): ModuleWithProviders {
    return {
      ngModule: SettingsServiceModule,
      providers: [{ provide: SettingsServiceConfigService, useValue: config }]
    };
  }
}