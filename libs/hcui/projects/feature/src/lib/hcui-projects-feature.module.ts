import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectsComponent } from './containers/projects/projects.component';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';

@NgModule({
  imports: [
    CommonModule,
    UtilsCommonModule,
    SharedUserInterfaceMepGridModule
  ],
  declarations: [ProjectsComponent],
})
export class HcuiProjectsFeatureModule {}
