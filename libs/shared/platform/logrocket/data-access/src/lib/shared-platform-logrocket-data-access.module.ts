import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LogRocketDataAccessConfig } from './config/log-rocket-data-access.config';

@NgModule({
  imports: [CommonModule],
})
export class SharedPlatformLogrocketDataAccessModule{

  static forRoot(config: LogRocketDataAccessConfig): ModuleWithProviders<SharedPlatformLogrocketDataAccessModule> {
    return {
      ngModule: SharedPlatformLogrocketDataAccessModule,
      providers: [{ provide: LogRocketDataAccessConfig, useValue: config }],
    };
  }
}
