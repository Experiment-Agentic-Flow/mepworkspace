import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SxmobileQuickListFacade } from './+state/quick-list/quick-list.facade';
import * as fromQuickList from './+state/quick-list/quick-list.reducer';
import { initialState, quickListReducer } from './+state/quick-list/quick-list.reducer';
import { SxmobileQuickListEffects } from './+state/quick-list/quick-list.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromQuickList.QUICK_LIST_FEATURE_KEY, quickListReducer, { initialState }),
    EffectsModule.forFeature([SxmobileQuickListEffects]),
  ],
  providers: [SxmobileQuickListFacade],
})
export class SxmobileSharedDataAccessModule {}
