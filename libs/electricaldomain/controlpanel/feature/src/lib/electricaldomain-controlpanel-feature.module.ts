import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProjectSummaryComponent } from './components/projectsummary/projectsummary.component';
import { CreateProjectComponent } from './components/createproject/createproject.component';
import { NetworkSummaryComponent } from './components/networksummary/networksummary.component';

export const controlPanelRoutes: Route[] = [
  {
    path: '',
    // canActivate: [canActivateWithValidAuthentication],
    // canDeactivate: [CanDeactivateGuard],
    component: CreateProjectComponent,
    // resolve: {
    //   SummaryResolverService,
    // },
  },
  {
    path: ':projectId',
    component: ProjectSummaryComponent,
  },
];
@NgModule({
  imports: [CommonModule, RouterModule.forChild(controlPanelRoutes), FormsModule],
  declarations: [ProjectSummaryComponent, CreateProjectComponent, NetworkSummaryComponent],
  exports: [ProjectSummaryComponent, CreateProjectComponent],
})
export class ElectricaldomainControlpanelFeatureModule {}
