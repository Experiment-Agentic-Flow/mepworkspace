import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { HcuiEstimatesFeatureModule } from '@hcworkspace/hcui/estimates/feature';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';

import { ProjectsComponent } from './containers/projects/projects.component';

@NgModule({
  imports: [CommonModule, SharedPlatformProjectsFeatureModule, SharedLegacyUiModule, HcuiEstimatesFeatureModule],
  declarations: [ProjectsComponent],
})
export class HcuiProjectsFeatureModule {}
