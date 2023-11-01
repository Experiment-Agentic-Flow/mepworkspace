import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProjectSummaryComponent } from './components/projectsummary/projectsummary.component';

export const controlPanelRoutes: Route[] = [
  {
    path: '',
    // canActivate: [MepAuthenticateGuard],
    // canDeactivate: [CanDeactivateGuard],
    component: ProjectSummaryComponent,
    // resolve: {
    //   SummaryResolverService,
    // },
  },
];
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(controlPanelRoutes),
    FormsModule
  ],
  declarations: [ProjectSummaryComponent],
  exports: [ProjectSummaryComponent]
})
export class ElectricaldomainControlpanelFeatureModule {}
