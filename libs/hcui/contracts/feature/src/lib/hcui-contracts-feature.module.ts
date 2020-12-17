import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CreateContractsComponent } from './components/create-contracts/create-contracts.component';
import { Route } from '@angular/router';

export const contractsRoutes: Route[] = [
  {
    path: '',
    component: CreateContractsComponent
  }
];

@NgModule({
  imports: [CommonModule],
  declarations: [CreateContractsComponent]
})
export class HcuiContractsFeatureModule {}
