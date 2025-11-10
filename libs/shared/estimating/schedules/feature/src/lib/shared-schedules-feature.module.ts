import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import {
  DxListModule,
  DxPopupModule,
} from 'devextreme-angular';
import { featureScopeFactory } from './transloco.scope';
import { SchedulesDrawingThumbnailsListComponent } from './components/schedules-drawing-thumbnails-list/schedules-drawing-thumbnails-list.component';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { AiSchedulesPreviewPanelComponent } from './components/ai-schedules-preview-panel/ai-schedules-preview-panel.component';
import { AiSchedulesPreviewGridComponent } from './components/ai-schedules-preview-grid/ai-schedules-preview-grid.component';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { AiScheduleReaderComponent } from './containers/ai-schedule-reader/ai-schedule-reader.component';

@NgModule({
  imports: [
    DxListModule,
    CommonModule,
    TranslocoModule,
    SharedEstimatingGraphicalTakeoffFeatureModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepGridModule,
    DxPopupModule
  ],
  declarations: [
    SchedulesDrawingThumbnailsListComponent,
    AiScheduleReaderComponent,
    AiSchedulesPreviewPanelComponent,
    AiSchedulesPreviewGridComponent
  ],
  exports: [
    SchedulesDrawingThumbnailsListComponent,
    AiScheduleReaderComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedSchedulesFeatureModule {}