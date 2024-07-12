import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as fromContentListManagement from './+state/content-list-management.reducer';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { ContentListItemEffects } from './+state/list-item/content-list-item.effects';
import { ContentListEffects } from './+state/list/content-list.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromContentListManagement.CONTENT_LIST_MANAGEMENT_FEATURE_KEY,
      fromContentListManagement.contentListManagementReducer,
      {
        metaReducers: [fromContentListManagement.clearFeatureState],
      },
    ),
    EffectsModule.forFeature([ContentListEffects, ContentListItemEffects]),
  ],
})
export class SharedContentListManagementDataAccessModule {}
