import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxPopupModule } from 'devextreme-angular';
import { EstimateGridComponent } from './components/estimate-grid/estimate-grid.component';
import { ProjectNameCellTemplateComponent } from './components/templates/project-name-cell-template.component';
import { featureScopeFactory } from './transloco.scope';

export const sharedEstimatesFeatureScopeName = 'mepEstimates';

@NgModule({
  imports: [
    CommonModule,
    SharedUserInterfaceMepSpinnerModule,
    TranslocoModule,
    TranslocoLocaleModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepDialogModule,
    SharedPlatformProjectsFeatureModule,
    DxPopupModule,
    ScrollingModule,
    FormsModule,
  ],
  declarations: [EstimateGridComponent, ProjectNameCellTemplateComponent],
  exports: [EstimateGridComponent, ProjectNameCellTemplateComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedEstimatingEstimatesFeatureModule {}
