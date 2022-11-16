import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TopazDataAccessConfig } from './config/topaz-data-access.config';
import { TopazFiqlQueryService } from './services/topaz-fiql-query.service';

@NgModule({
  imports: [CommonModule],
})
export class HcuiContentProvidersTopazComponentDataAccessModule {
  static forRoot(config: TopazDataAccessConfig): ModuleWithProviders<HcuiContentProvidersTopazComponentDataAccessModule> {
    return {
      ngModule: HcuiContentProvidersTopazComponentDataAccessModule,
      providers: [{ provide: TopazDataAccessConfig, useValue: config }, TopazFiqlQueryService],
    };
  }
}
