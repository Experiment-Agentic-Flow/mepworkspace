import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TopazDataAccessConfig } from './config/topaz-data-access.config';
import { TopazFiqlQueryService } from './services/topaz-fiql-query.service';

@NgModule({
  imports: [CommonModule],
})
export class SharedContentProvidersTopazDataAccessModule {
  static forRoot(config: TopazDataAccessConfig): ModuleWithProviders<SharedContentProvidersTopazDataAccessModule> {
    return {
      ngModule: SharedContentProvidersTopazDataAccessModule,
      providers: [{ provide: TopazDataAccessConfig, useValue: config }, TopazFiqlQueryService],
    };
  }
}
