import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SupplyComponent } from './components/supply/supply.component';
import { MatLegacyProgressSpinnerModule as MatProgressSpinnerModule } from '@angular/material/legacy-progress-spinner';
import { MatLegacyProgressBarModule as MatProgressBarModule } from '@angular/material/legacy-progress-bar';
import { MatLegacyRadioModule as MatRadioModule, MAT_LEGACY_RADIO_DEFAULT_OPTIONS as MAT_RADIO_DEFAULT_OPTIONS } from '@angular/material/legacy-radio';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatLegacyTooltipModule as MatTooltipModule } from '@angular/material/legacy-tooltip';

import { SupplyPhaseComponent } from './components/supply-phase/supply-phase.component';
import { SupplyFrequencyComponent } from './components/supply-frequency/supply-frequency.component';
import { SupplyVoltageComponent } from './components/supply-voltage/supply-voltage.component';
import { SupplyPhaseConductorSizingComponent } from './components/supply-phase-conductor-sizing/supply-phase-conductor-sizing.component';
import { SupplyParallelSuppliesComponent } from './components/supply-parallel-supplies/supply-parallel-supplies.component';
import { SupplySystemComponent } from './components/supply-system/supply-system.component';
import { SupplyVoltagedropsettingComponent } from './components/supply-voltagedropsetting/supply-voltagedropsetting.component';
import { SupplyFaultLevelsComponent } from './components/supply-fault-levels/supply-fault-levels.component';
import { SupplyTnsystemComponent } from './components/supply-tnsystem/supply-tnsystem.component';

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
    MatDividerModule,
    MatIconModule,
    MatTooltipModule,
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
    SupplyFaultLevelsComponent,
    SupplyTnsystemComponent,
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
