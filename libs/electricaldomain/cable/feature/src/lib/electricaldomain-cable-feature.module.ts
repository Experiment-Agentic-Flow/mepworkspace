import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CableComponent } from './components/cable/cable.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { CableEuroClassComponent } from './components/cable-euro-class/cable-euro-class.component';
import { CableLengthComponent } from './components/cable-length/cable-length.component';

export const cableRoutes: Route[] = [
  {
    path: '',
    component: CableComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(cableRoutes),
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
  ],
  declarations: [
    CableComponent,
    CableEuroClassComponent,
    CableLengthComponent
  ],
  exports: [CableComponent],
})
export class ElectricaldomainCableFeatureModule {}
