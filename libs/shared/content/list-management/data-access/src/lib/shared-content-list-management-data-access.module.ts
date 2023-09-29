import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentListManagementService } from './services/content-list-management.service';
import * as fromContentListManagement from './+state/content-list-management.reducer';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { ContentListManagementEffects } from './+state/content-list-management.effects';
import { ContentListTreeFacade } from './+state/content-list-tree.facade';
import { ContentListManagementConfig } from './config/content-list-management.config';
import { ContentListGridFacade } from './+state/content-list-grid.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromContentListManagement.CONTENT_LIST_MANAGEMENT_FEATURE_KEY,
      fromContentListManagement.reducer,
      {
        initialState: fromContentListManagement.initialState,
        metaReducers: [fromContentListManagement.clearFeatureState],
      }
    ),
    EffectsModule.forFeature([ContentListManagementEffects]),
  ],
  providers: [ContentListManagementService, ContentListTreeFacade, ContentListGridFacade],
})
export class SharedContentListManagementDataAccessModule {
  static forRoot(
    config: ContentListManagementConfig
  ): ModuleWithProviders<SharedContentListManagementDataAccessModule> {
    return {
      ngModule: SharedContentListManagementDataAccessModule,
      providers: [{ provide: ContentListManagementConfig, useValue: config }],
    };
  }
}
