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
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { ManageProjectComponent } from './components/manage-project/manage-project.component';
import { ModifiedByCellTemplateComponent } from './components/projects-grid/configuration/grid-templates/modified-by-cell-template.component';
import { ProjectsComponent } from './components/projects-grid/projects.component';
import { SelectProjectComponent } from './components/select-project/select-project.component';

@NgModule({
  imports: [
    CommonModule,
    SharedLegacyUtilsCommonModule,
    SharedUserInterfaceMepGridModule,
    DxPopupModule,
    DxDateBoxModule,
    DxScrollViewModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    FormsModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    ReactiveFormsModule,
    NgSelectModule,
    SharedLegacyUiModule,
  ],
  declarations: [ProjectsComponent, ManageProjectComponent, ModifiedByCellTemplateComponent, SelectProjectComponent],
  exports: [ModifiedByCellTemplateComponent, ProjectsComponent, ManageProjectComponent, SelectProjectComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SharedProjectsFeatureModule {}
