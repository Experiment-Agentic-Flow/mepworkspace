import { CommonModule } from '@angular/common';
import { SharedProjectsFeatureModule } from '@hcworkspace/shared/projects/feature';
import { NgModule } from '@angular/core';
import { ProjectsComponent } from './containers/projects/list/projects.component';

@NgModule({
  imports: [CommonModule, SharedProjectsFeatureModule],
  declarations: [ProjectsComponent],
})
export class CxuiProcurementProjectsFeatureModule {}
