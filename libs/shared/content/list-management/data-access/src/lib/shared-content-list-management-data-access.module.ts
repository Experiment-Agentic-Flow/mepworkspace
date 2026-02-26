import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import * as fromContentListManagement from './+state/content-list-management.reducer';
import { ContentListItemEffects } from './+state/list-item/content-list-item.effects';
import { ContentListEffects } from './+state/list/content-list.effects';
import { ConsumeContentListManagementCommandsEffects } from './+state/consumers/consume-content-list-management-commands.effects';
import { PublishContentListManagementEventsEffects } from './+state/producers/publish-content-list-management-events.effects';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentListManagementApiService } from './api-services/content-list-management-api.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromContentListManagement.CONTENT_LIST_MANAGEMENT_FEATURE_KEY,
      fromContentListManagement.contentListManagementReducer,
      {
        metaReducers: [fromContentListManagement.clearFeatureState],
      }
    ),
    EffectsModule.forFeature([
      ContentListEffects,
      ContentListItemEffects,
      ConsumeContentListManagementCommandsEffects,
      PublishContentListManagementEventsEffects
    ]),
  ],
  providers: [
    { provide: ContentListManagementApi, useExisting: ContentListManagementApiService },
  ],
})
export class SharedContentListManagementDataAccessModule {}
