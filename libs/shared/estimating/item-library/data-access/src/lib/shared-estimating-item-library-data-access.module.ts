import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromImportItems from './+state/import-items.reducer';
import { ImportItemsEffects } from './+state/import-items.effects';
import { ImportItemsFacade } from './+state/import-items.facade';
import { SignalREffects } from 'ngrx-signalr-core';
import { clearFeatureState } from './+state/import-items.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromImportItems.IMPORT_ITEMS_FEATURE_KEY, fromImportItems.importItemsReducer, {
      metaReducers: [clearFeatureState],
    }),
    EffectsModule.forFeature([ImportItemsEffects, SignalREffects]),
  ],
  providers: [ImportItemsFacade],
})
export class SharedEstimatingItemLibraryDataAccessModule {}
