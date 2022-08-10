import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SitesConfig } from './config/sitesConfig';
import { EffectsModule } from '@ngrx/effects';
import { SitesEffects } from './+state/sites.effects';
import { StoreModule } from '@ngrx/store';
import { initialSitesState, sitesReducer, SITES_FEATURE_KEY } from './+state/sites.reducer';
import { SitesService } from './sites.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SITES_FEATURE_KEY, sitesReducer, { initialState: initialSitesState }),
    EffectsModule.forFeature([SitesEffects]),
  ],
  providers: [SitesService],
})
export class SharedSitesDataAccessModule {
  static forRoot(config: SitesConfig): ModuleWithProviders<SharedSitesDataAccessModule> {
    return {
      ngModule: SharedSitesDataAccessModule,
      providers: [{ provide: SitesConfig, useValue: config }],
    };
  }
}
