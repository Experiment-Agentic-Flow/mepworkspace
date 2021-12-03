import { NgModule } from '@angular/core';
import { SharedProjectsFeatureModule } from '@hcworkspace/shared/projects/feature';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { ProjectsHcuiComponent } from './containers/projects/projects.component';


@NgModule({
  imports: [SharedProjectsFeatureModule, SharedUiModule],
  declarations: [ProjectsHcuiComponent],
})
export class HcuiProjectsFeatureModule {}
