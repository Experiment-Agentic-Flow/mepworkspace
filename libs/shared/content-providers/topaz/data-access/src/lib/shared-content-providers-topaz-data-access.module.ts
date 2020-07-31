import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TopazDataAccessConfig } from './config/topaz-data-access.config';

@NgModule({
  imports: [CommonModule]
})
export class SharedContentProvidersTopazDataAccessModule {
  static forRoot(config: TopazDataAccessConfig): ModuleWithProviders {
    return {
      ngModule: SharedContentProvidersTopazDataAccessModule,
      providers: [{ provide: TopazDataAccessConfig, useValue: config }]
    };
  }
}
