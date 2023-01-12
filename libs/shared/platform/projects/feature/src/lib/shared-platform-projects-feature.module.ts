import { featureScopeName, featureScopeLoader } from './transloco.scope';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { DxPopupModule, DxDateBoxModule, DxScrollViewModule } from 'devextreme-angular';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { ManageProjectComponent } from './components/manage-project/manage-project.component';
import { ModifiedByCellTemplateComponent } from './components/projects-grid/configuration/grid-templates/modified-by-cell-template.component';
import { ProjectsComponent } from './components/projects-grid/projects.component';
import { SelectProjectOptionComponent } from './components/select-project-option/select-project-option.component';

@NgModule({
  imports: [
    CommonModule,
    SharedLegacyUtilsCommonModule,
    SharedUserInterfaceMepGridModule,
    DxPopupModule,
    DxDateBoxModule,
    DxScrollViewModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    FormsModule,
    SharedUserInterfaceMepToolbarModule,
    ReactiveFormsModule,
    NgSelectModule,
    SharedLegacyUiModule,
  ],
  declarations: [
    ProjectsComponent,
    ManageProjectComponent,
    ModifiedByCellTemplateComponent,
    SelectProjectOptionComponent,
  ],
  exports: [ModifiedByCellTemplateComponent, ProjectsComponent, ManageProjectComponent, SelectProjectOptionComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SharedPlatformProjectsFeatureModule {}
