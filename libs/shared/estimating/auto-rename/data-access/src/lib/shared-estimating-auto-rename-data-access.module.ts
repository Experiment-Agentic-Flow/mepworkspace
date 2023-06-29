import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromAutoRename from './+state/auto-rename.reducer';
import { AutoRenameEffects } from './+state/auto-rename.effects';
import { AutoRenameFacade } from './+state/auto-rename.facade';
import { AutoRenameSnapshotSelectionPanelFacade } from './+state/auto-rename-snapshot-selection-panel.facade';
import { AutoRenameDrawingsSelectionFacade } from './+state/auto-rename-drawings-selection.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromAutoRename.AUTO_RENAME_FEATURE_KEY, fromAutoRename.autoRenameReducer),
    EffectsModule.forFeature([AutoRenameEffects]),
  ],
  providers: [AutoRenameFacade],
})
export class SharedEstimatingAutoRenameDataAccessModule {}
