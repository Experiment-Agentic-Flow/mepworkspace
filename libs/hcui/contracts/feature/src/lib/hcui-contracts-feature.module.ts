import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CreateContractsComponent } from './components/create-contracts/create-contracts.component';
import { Route } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';


export const contractsRoutes: Route[] = [
  {
    path: '',
    component: CreateContractsComponent
  }
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule
  ],
  declarations: [
    CreateContractsComponent
  ]
})
export class HcuiContractsFeatureModule {}
