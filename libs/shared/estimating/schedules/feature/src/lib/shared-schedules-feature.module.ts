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

@NgModule({
  imports: [
    DxListModule,
    CommonModule,
    TranslocoModule,
    SharedEstimatingGraphicalTakeoffFeatureModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [
    DesignationsDrawingThumbnailsListComponent,
    DesignationsAutoCreateComponent,

    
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