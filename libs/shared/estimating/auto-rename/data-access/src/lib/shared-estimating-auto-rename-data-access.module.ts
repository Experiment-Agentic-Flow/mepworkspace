import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AutoRenameEffects } from './+state/auto-rename.effects';
import * as fromAutoRename from './+state/auto-rename.reducer';
import { clearFeatureState } from './+state/auto-rename.reducer';
import { AutoRenameApiService } from './api-services/auto-rename-api.service';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromAutoRename.AUTO_RENAME_FEATURE_KEY, fromAutoRename.autoRenameReducer, {
      metaReducers: [clearFeatureState],
    }),
    EffectsModule.forFeature([AutoRenameEffects]),
  ],
  providers: [{ provide: AutoRenameApi, useExisting: AutoRenameApiService }],
})
export class SharedEstimatingAutoRenameDataAccessModule {}
