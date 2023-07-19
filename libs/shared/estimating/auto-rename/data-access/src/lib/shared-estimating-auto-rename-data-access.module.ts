import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromAutoRename from './+state/auto-rename.reducer';
import { AutoRenameEffects } from './+state/auto-rename.effects';
import { clearFeatureState } from './+state/auto-rename.reducer';
import { AutoRenameConfig } from './config/auto-rename.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromAutoRename.AUTO_RENAME_FEATURE_KEY, fromAutoRename.autoRenameReducer, {
      metaReducers: [clearFeatureState],
    }),
    EffectsModule.forFeature([AutoRenameEffects]),
  ],
})
export class SharedEstimatingAutoRenameDataAccessModule {
  static forRoot(config: AutoRenameConfig): ModuleWithProviders<SharedEstimatingAutoRenameDataAccessModule> {
    return {
      ngModule: SharedEstimatingAutoRenameDataAccessModule,
      providers: [{ provide: AutoRenameConfig, useValue: config }],
    };
  }
}
