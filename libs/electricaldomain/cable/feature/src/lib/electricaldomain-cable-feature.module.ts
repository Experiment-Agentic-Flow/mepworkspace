import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CableComponent } from './components/cable/cable.component';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { CableEuroClassComponent } from './components/cable-euro-class/cable-euro-class.component';
import { CableLengthComponent } from './components/cable-length/cable-length.component';

export const cableRoutes: Route[] = [
  {
    path: 'CableLength',
     component: CableLengthComponent,
  },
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
