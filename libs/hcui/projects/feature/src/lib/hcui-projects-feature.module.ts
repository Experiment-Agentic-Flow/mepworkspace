import { NgModule } from '@angular/core';
import { SharedProjectsFeatureModule } from '@hcworkspace/shared/projects/feature';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { ProjectsComponent } from './containers/projects/projects.component';

@NgModule({
  imports: [SharedProjectsFeatureModule, SharedUiModule],
  declarations: [ProjectsComponent],
})
export class HcuiProjectsFeatureModule {}
