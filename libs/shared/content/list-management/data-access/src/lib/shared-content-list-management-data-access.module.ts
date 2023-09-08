import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentListManagementService } from './services/content-list-management.service';
import * as fromContentListManagement from './+state/content-list-management.reducer';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { ContentListManagementEffects } from './+state/content-list-management.effects';
import { ContentListsFacade } from './+state/content-list-management.facade';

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
  providers: [ContentListManagementService, ContentListsFacade],
})
export class SharedContentListManagementDataAccessModule {}
