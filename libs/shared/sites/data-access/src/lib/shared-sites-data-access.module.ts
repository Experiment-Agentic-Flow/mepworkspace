import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SitesConfig } from './config/sitesConfig';
import { EffectsModule } from '@ngrx/effects';
import { SitesEffects } from './+state/sites.effects';

@NgModule({
  imports: [CommonModule, EffectsModule.forFeature([SitesEffects])]
})
export class SharedSitesDataAccessModule {
  static forRoot(config: SitesConfig): ModuleWithProviders<SharedSitesDataAccessModule> {
    return {
      ngModule: SharedSitesDataAccessModule,
      providers: [{ provide: SitesConfig, useValue: config }]
    };
  }
}
