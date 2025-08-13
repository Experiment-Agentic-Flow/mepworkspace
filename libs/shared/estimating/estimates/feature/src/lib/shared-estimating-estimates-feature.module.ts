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
import { LinkEstimateWithoutProjectComponent } from './components/link-estimate-without-project/link-estimate-without-project.component';
import { SetProjectComponent } from './components/set-project/set-project.component';
import { featureScopeFactory } from './transloco.scope';
import { ProjectNameCellTemplateComponent } from './components/templates/project-name-cell-template.component';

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
  declarations: [EstimateGridComponent, LinkEstimateWithoutProjectComponent, SetProjectComponent, ProjectNameCellTemplateComponent],
  exports: [EstimateGridComponent, LinkEstimateWithoutProjectComponent, ProjectNameCellTemplateComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ]
})
export class SharedEstimatingEstimatesFeatureModule {}
