import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SupplyComponent } from './components/supply/supply.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatRadioModule, MAT_RADIO_DEFAULT_OPTIONS } from '@angular/material/radio';

import { SupplyPhaseComponent } from './components/supply-phase/supply-phase.component';
import { SupplyFrequencyComponent } from './components/supply-frequency/supply-frequency.component';
import { SupplyVoltageComponent } from './components/supply-voltage/supply-voltage.component';
import { SupplyPhaseConductorSizingComponent } from './components/supply-phase-conductor-sizing/supply-phase-conductor-sizing.component';
import { SupplyParallelSuppliesComponent } from './components/supply-parallel-supplies/supply-parallel-supplies.component';
import { SupplySystemComponent } from './components/supply-system/supply-system.component';
import { SupplyVoltagedropsettingComponent } from './components/supply-voltagedropsetting/supply-voltagedropsetting.component';

export const supplyRoutes: Route[] = [
  {
    path: '',
    // canActivate: [MepAuthenticateGuard],
    // canDeactivate: [CanDeactivateGuard],
    component: SupplyComponent,
    // resolve: {
    //   SummaryResolverService,
    // },
  },
];
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(supplyRoutes),
    FormsModule,
    MatProgressSpinnerModule,
    MatProgressBarModule,
    MatRadioModule,
  ],
  declarations: [
    SupplyComponent,
    SupplyPhaseComponent,
    SupplyFrequencyComponent,
    SupplyVoltageComponent,
SupplyPhaseConductorSizingComponent,
    SupplyParallelSuppliesComponent,
    SupplySystemComponent,
    SupplyVoltagedropsettingComponent,
  ],
  exports: [SupplyComponent],
  providers: [
    {
      provide: MAT_RADIO_DEFAULT_OPTIONS,
      useValue: { color: 'accent' },
    },
  ],
})
export class ElectricaldomainSupplyFeatureModule {}
