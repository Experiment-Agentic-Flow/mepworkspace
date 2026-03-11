import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromBulkEdit from './+state/bulkedit.reducer';
import { BulkEditEffects } from './+state/bulkedit.effects';
import { BulkEditFacade } from './+state/bulkedit.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromBulkEdit.BULKEDIT_FEATURE_KEY, fromBulkEdit.bulkEditReducer),
    EffectsModule.forFeature([BulkEditEffects]),
  ],
  providers: [BulkEditFacade],
})
export class DataAccessModule {}
