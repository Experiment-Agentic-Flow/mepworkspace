import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectsComponent } from './containers/projects/projects.component';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { ManageProjectComponent } from './components/manage-project/manage-project.component';
import { DxDateBoxModule, DxPopupModule, DxScrollViewModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ModifiedByCellTemplateComponent } from './containers/projects/configuration/grid-templates/modified-by-cell-template.component';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { EmailInputComponent } from './components/email-input/email-input.component';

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
    SharedUiModule
  ],
  declarations: [ProjectsComponent, ManageProjectComponent, ModifiedByCellTemplateComponent, EmailInputComponent],
  exports: [
    ModifiedByCellTemplateComponent
  ]
})
export class HcuiProjectsFeatureModule {}
