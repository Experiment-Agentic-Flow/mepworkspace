import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedProjectsFeatureModule } from '@hcworkspace/shared/projects/feature';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { ProjectsHcuiComponent } from './containers/projects/projects.component';

export const hcuiProjectsRoutes: Route[] = [
  {
    path: '',
    component: ProjectsHcuiComponent,
  },
];

@NgModule({
  imports: [SharedProjectsFeatureModule, SharedUiModule, RouterModule.forChild(hcuiProjectsRoutes)],
  declarations: [ProjectsHcuiComponent],
})
export class HcuiProjectsFeatureModule {}
