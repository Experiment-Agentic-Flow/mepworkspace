import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedEstimatingItemLibraryUtilModule } from '@hcworkspace/shared/estimating/content/item-library/util';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SignalREffects } from 'ngrx-signalr-core';
import { ImportItemsEffects } from './+state/import-items.effects';
import { ImportItemsFacade } from './+state/import-items.facade';
import * as fromImportItems from './+state/import-items.reducer';
import { TrimbleContentExplorerEffects } from './+state/trimble-content-explorer/trimble-content-explorer.effects';
import * as fromContentExplorer from './+state/trimble-content-explorer/trimble-content-explorer.reducer';
import { TrimbleContentExplorerApiService } from './api-services/trimble-content-explorer-api.service';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromImportItems.IMPORT_ITEMS_FEATURE_KEY, fromImportItems.importItemsReducer),
    EffectsModule.forFeature([ImportItemsEffects, SignalREffects]),
    SharedEstimatingItemLibraryUtilModule,
    StoreModule.forFeature(
      fromContentExplorer.TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY,
      fromContentExplorer.trimbleContentExplorerReducer
    ),
    EffectsModule.forFeature([TrimbleContentExplorerEffects]),
  ],
  providers: [ImportItemsFacade, { provide: TrimbleContentExplorerApi, useExisting: TrimbleContentExplorerApiService }],
})
export class SharedEstimatingItemLibraryDataAccessModule {}
