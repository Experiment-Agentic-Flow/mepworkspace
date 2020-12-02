import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SitesConfig } from './config/sitesConfig';

@NgModule({
  imports: [CommonModule]
})
export class SharedSitesDataAccessModule {
  static forRoot(config: SitesConfig): ModuleWithProviders<SharedSitesDataAccessModule> {
    return {
      ngModule: SharedSitesDataAccessModule,
      providers: [{ provide: SitesConfig, useValue: config }]
    };
  }
}
