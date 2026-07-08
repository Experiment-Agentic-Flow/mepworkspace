import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AutocountEffects } from './+state/autocount.effects';
import { AUTOCOUNT_FEATURE_KEY, autocountReducer } from './+state/autocount.reducer';
import { AutocountApiService } from './api-services/autocount-api.service';
import { PublishAutocountEventsEffects } from './+state/producers/publish-autocount-events.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(AUTOCOUNT_FEATURE_KEY, autocountReducer),
    EffectsModule.forFeature([
      AutocountEffects,
      PublishAutocountEventsEffects
    ]),
  ],
  providers: [{ provide: AutocountApi, useExisting: AutocountApiService }],
})
export class SharedAutocountDataAccessModule {}
