import { featureScopeName, featureScopeLoader } from './transloco.scope';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { DxPopupModule, DxDateBoxModule, DxScrollViewModule } from 'devextreme-angular';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { ManageProjectComponent } from './components/manage-project/manage-project.component';
import { ModifiedByCellTemplateComponent } from './components/projects-grid/configuration/grid-templates/modified-by-cell-template.component';
import { ProjectsBaseComponent } from './components/projects-grid/projects.component';

@NgModule({
  imports: [
    CommonModule,
    UtilsCommonModule,
    SharedUserInterfaceMepGridModule,
    DxPopupModule,
    DxDateBoxModule,
    DxScrollViewModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    FormsModule,
    SharedUserInterfaceMepToolbarModule,
    ReactiveFormsModule,
    NgSelectModule,
    SharedUiModule,
  ],
  declarations: [ProjectsBaseComponent, ManageProjectComponent, ModifiedByCellTemplateComponent],
  exports: [ModifiedByCellTemplateComponent, ProjectsBaseComponent, ManageProjectComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SharedProjectsFeatureModule {}
