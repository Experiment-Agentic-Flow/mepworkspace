import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SupplyComponent, ElectricaldomainSupplyUiModule } from '@hcworkspace/electricaldomain/supply/ui';

export const supplyRoutes: Route[] = [
  {
    path: '',
    // canActivate: [MepAuthenticateGuard],
    // canDeactivate: [CanDeactivateGuard],
    component: SupplyComponent,
    // resolve: {
    //   SummaryResolverService,
    // },
  }
];
@NgModule({
  imports: [
    CommonModule,  
    RouterModule.forChild(supplyRoutes),
    ElectricaldomainSupplyUiModule,
  ],
})
export class ElectricaldomainSupplyFeatureModule {}
