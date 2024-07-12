import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as fromContentListManagement from './+state/content-list-management.reducer';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { ContentListItemEffects } from './+state/list-item/content-list-item.effects';
import { ContentListEffects } from './+state/list/content-list.effects';
import { ListManagementApi } from '@hcworkspace/shared/list-management/api';
import { ListManagementApiService } from './api-service/list-management-api.service';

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
  providers: [{ provide: ListManagementApi, useExisting: ListManagementApiService }],
})
export class SharedContentListManagementDataAccessModule {}
