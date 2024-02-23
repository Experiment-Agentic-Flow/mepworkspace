import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AutoRenameEffects } from './+state/auto-rename.effects';
import * as fromAutoRename from './+state/auto-rename.reducer';
import { clearFeatureState } from './+state/auto-rename.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromAutoRename.AUTO_RENAME_FEATURE_KEY, fromAutoRename.autoRenameReducer, {
      metaReducers: [clearFeatureState],
    }),
    EffectsModule.forFeature([AutoRenameEffects]),
  ],
})
export class SharedEstimatingAutoRenameDataAccessModule {}
