import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LuckinsDataAccessConfig } from './config/luckins-data-access.config';

@NgModule({
  imports: [CommonModule],
  providers: [],
})
export class SharedContentProvidersLuckinsDataAccessModule {
  static forRoot(config: LuckinsDataAccessConfig): ModuleWithProviders<SharedContentProvidersLuckinsDataAccessModule> {
    return {
      ngModule: SharedContentProvidersLuckinsDataAccessModule,
      providers: [{ provide: LuckinsDataAccessConfig, useValue: config }],
    };
  }
}
