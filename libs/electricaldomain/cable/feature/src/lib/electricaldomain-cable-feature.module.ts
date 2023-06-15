import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CableComponent } from './components/cable/cable.component';
import { FormsModule } from '@angular/forms';

export const cableRoutes: Route[] = [
  {
    path: '',
    component: CableComponent,
  },
];

@NgModule({
  imports: [CommonModule,
    RouterModule.forChild(cableRoutes),
    FormsModule],
  declarations: [CableComponent],
  exports: [CableComponent]
})
export class ElectricaldomainCableFeatureModule {}
