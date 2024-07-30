import { WbsEffects } from './+state/wbs.effects';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import * as fromWbs from './+state/wbs.reducer';
import { EffectsModule } from '@ngrx/effects';
import { NgModule } from '@angular/core';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { HcuiWbsApiService } from './api-services/hcui-wbs-api';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromWbs.WBS_FEATURE_KEY, fromWbs.wbsReducer, {
      initialState: fromWbs.initialState,
    }),
    EffectsModule.forFeature([WbsEffects]),
  ],
  providers: [ { provide: HcuiWbsApi, useExisting: HcuiWbsApiService }],
})
export class HcuiWbsDataAccessModule {}
