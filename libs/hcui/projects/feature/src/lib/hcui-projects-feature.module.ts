import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { HcuiEstimatesFeatureModule } from '@hcworkspace/hcui/estimates/feature';
import { SharedProjectsFeatureModule } from '@hcworkspace/shared/projects/feature';
import { SharedUiModule } from '@hcworkspace/shared-legacy-ui';

import { ProjectsComponent } from './containers/projects/projects.component';

@NgModule({
  imports: [CommonModule, SharedProjectsFeatureModule, SharedUiModule, HcuiEstimatesFeatureModule],
  declarations: [ProjectsComponent],
})
export class HcuiProjectsFeatureModule {}
