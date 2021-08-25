import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectsComponent } from './containers/projects/projects.component';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { CreateProjectComponent } from './components/create-project/create-project.component';
import { DxDateBoxModule, DxPopupModule, DxScrollViewModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ModifiedByCellTemplateComponent } from './containers/projects/configuration/grid-templates/modified-by-cell-template.component';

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
    ReactiveFormsModule
  ],
  declarations: [ProjectsComponent, CreateProjectComponent, ModifiedByCellTemplateComponent],
  exports: [
    ModifiedByCellTemplateComponent
  ]
})
export class HcuiProjectsFeatureModule {}
