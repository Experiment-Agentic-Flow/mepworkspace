import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import {FormsModule} from '@angular/forms';
import { SupplyComponent } from './components/supply/supply.component';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatProgressBarModule } from '@angular/material/progress-bar';
import {MatRadioModule, MAT_RADIO_DEFAULT_OPTIONS} from '@angular/material/radio';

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
    MatProgressSpinnerModule,
    MatProgressBarModule,
    MatRadioModule
      ],
  declarations: [
    SupplyComponent
  ],
  exports: [
    SupplyComponent
  ],
  providers: [
    {
      provide: MAT_RADIO_DEFAULT_OPTIONS,
      useValue: { color: 'accent' },
  }
  ]
})
export class ElectricaldomainSupplyFeatureModule {}
