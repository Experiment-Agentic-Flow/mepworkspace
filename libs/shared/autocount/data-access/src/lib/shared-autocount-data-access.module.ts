import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutocountConfig } from './config/autocount.config';

@NgModule({
  imports: [CommonModule],
})
export class SharedAutocountDataAccessModule {
  static forRoot(config: AutocountConfig): ModuleWithProviders<SharedAutocountDataAccessModule> {
    return {
      ngModule: SharedAutocountDataAccessModule,
      providers: [{ provide: AutocountConfig, useValue: config }],
    };
  }
}
