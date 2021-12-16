import { LandingPageComponent } from './containers/projects/landing-page/landing-page.component';
import { SharedProjectsFeatureModule } from '@hcworkspace/shared/projects/feature';
import { NgModule } from '@angular/core';
import { ProjectsComponent } from './containers/projects/list/projects.component';
import { ProjectsDetailsComponent } from './components/projects-details/projects-details.component';

@NgModule({
  imports: [SharedProjectsFeatureModule],
  declarations: [ProjectsComponent, ProjectsDetailsComponent, LandingPageComponent],
  exports: [],
})
export class CxuiProcurementProjectsFeatureModule {}
