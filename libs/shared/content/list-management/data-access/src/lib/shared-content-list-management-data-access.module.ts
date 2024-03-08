import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as fromContentListManagement from './+state/content-list-management.reducer';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { ContentListManagementEffects } from './+state/content-list-management.effects';
import { ContentListItemEffects } from './+state/list-item/content-list-item.effects';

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
    EffectsModule.forFeature([ContentListManagementEffects, ContentListItemEffects]),
  ],
})
export class SharedContentListManagementDataAccessModule {}
