import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import {FormsModule} from '@angular/forms';
import { SupplyComponent } from './components/supply/supply.component';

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
    FormsModule,   
      ],
  declarations: [
    SupplyComponent
  ],
  exports: [
    SupplyComponent
  ]
})
export class ElectricaldomainSupplyFeatureModule {}
