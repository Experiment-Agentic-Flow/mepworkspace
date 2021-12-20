import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedProjectsFeatureModule } from '@hcworkspace/shared/projects/feature';
import { HcuiEstimatesFeatureModule } from '@hcworkspace/hcui/estimates/feature';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { ProjectsComponent } from './containers/projects/projects.component';

@NgModule({
  imports: [SharedProjectsFeatureModule, SharedUiModule, RouterModule, HcuiEstimatesFeatureModule],
  declarations: [ProjectsComponent],
})
export class HcuiProjectsFeatureModule {}
