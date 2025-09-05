import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromAutomaticFittings from './+state/automatic-fittings.reducer';
import { AutomaticFittingsEffects } from './+state/automatic-fittings.effects';
import { AutomaticFittingsApi } from '@hcworkspace/takeoff/automatic-fittings/api';
import { AutomaticFittingsApiService } from './api-service/automatic-fittings-api.service';
import { AutomaticFittingsFacade } from './+state/automatic-fittings.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromAutomaticFittings.AUTOMATIC_FITTINGS_FEATURE_KEY, fromAutomaticFittings.reducer),
    EffectsModule.forFeature([AutomaticFittingsEffects]),
  ],
  providers: [
  AutomaticFittingsFacade,
  { provide: AutomaticFittingsApi, useExisting: AutomaticFittingsApiService }
  ]
})
export class HcuiAutomaticFittingsDataAccessModule {
  
}
