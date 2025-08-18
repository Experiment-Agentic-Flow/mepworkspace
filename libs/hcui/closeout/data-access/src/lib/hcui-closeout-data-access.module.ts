import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import { CloseoutEffects } from './+state/closeout.effects';
import { closeoutReducer, CLOSEOUT_FEATURE_KEY, initialCloseoutState } from './+state/closeout.reducer';
import { CloseoutApi } from './api-services/closeout-api';
import { HcuiCloseoutApi } from '@hcworkspace/hcui/closeout/api';
import { CloseoutQuotesEffects } from './+state/closeout-quotes/closeout-quotes.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(CLOSEOUT_FEATURE_KEY, closeoutReducer, { initialState: initialCloseoutState }),
    EffectsModule.forFeature([CloseoutEffects, CloseoutQuotesEffects])
  ],
  providers: [
    { provide: HcuiCloseoutApi, useClass: CloseoutApi },
  ],
})
export class HcuiCloseoutDataAccessModule {}
