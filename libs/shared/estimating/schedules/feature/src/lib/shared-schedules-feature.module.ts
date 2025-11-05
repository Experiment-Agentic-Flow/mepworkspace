import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import {
  DxListModule,
} from 'devextreme-angular';
import { featureScopeFactory } from './transloco.scope';
import { DesignationsDrawingThumbnailsListComponent } from './components/designations-drawing-thumbnails-list/designations-drawing-thumbnails-list.component';
import { DesignationsAutoCreateComponent } from './containers/designations-auto-create/designations-auto-create.component';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { AiDesignationsPreviewPanelComponent } from './components/ai-designations-preview-panel/ai-designations-preview-panel.component';
import { AiDesignationsPreviewGridComponent } from './components/ai-designations-preview-grid/ai-designations-preview-grid.component';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';

@NgModule({
  imports: [
    DxListModule,
    CommonModule,
    TranslocoModule,
    SharedEstimatingGraphicalTakeoffFeatureModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepGridModule,
  ],
  declarations: [
    DesignationsDrawingThumbnailsListComponent,
    DesignationsAutoCreateComponent,
    AiDesignationsPreviewPanelComponent,
    AiDesignationsPreviewGridComponent
  ],
  exports: [
    DesignationsDrawingThumbnailsListComponent,
    DesignationsAutoCreateComponent,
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