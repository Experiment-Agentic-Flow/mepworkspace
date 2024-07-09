import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedEstimatingItemLibraryUtilModule } from '@hcworkspace/shared/estimating/item-library/util';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SignalREffects } from 'ngrx-signalr-core';
import { ImportItemsEffects } from './+state/import-items.effects';
import { ImportItemsFacade } from './+state/import-items.facade';
import * as fromImportItems from './+state/import-items.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromImportItems.IMPORT_ITEMS_FEATURE_KEY, fromImportItems.importItemsReducer),
    EffectsModule.forFeature([ImportItemsEffects, SignalREffects]),
    SharedEstimatingItemLibraryUtilModule,
  ],
  providers: [ImportItemsFacade],
})
export class SharedEstimatingItemLibraryDataAccessModule {}
