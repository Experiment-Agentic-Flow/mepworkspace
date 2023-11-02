import { NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CableOldComponent } from './components/cable/cable.old.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatLegacyTooltipModule as MatTooltipModule } from '@angular/material/legacy-tooltip';
import { MatLegacyProgressSpinnerModule as MatProgressSpinnerModule } from '@angular/material/legacy-progress-spinner';

import { CableTypeComponent } from './components/cable-type/cable-type.component';
import { CableEuroClassComponent } from './components/cable-euro-class/cable-euro-class.component';
import { CableInstallationMethodComponent } from './components/cable-installation-method/cable-installation-method.component';
import { CableLengthComponent } from './components/cable-length/cable-length.component';
import { CableDepthOfLayComponent } from './components/cable-depth-of-lay/cable-depth-of-lay.component';
import { CableSoilThermalResistivityComponent } from './components/cable-soil-thermal-resistivity/cable-soil-thermal-resistivity.component';
import { CableConfigurationComponent } from './components/cable-configuration/cable-configuration.component';
import { CableDistanceComponent } from './components/cable-distance/cable-distance.component';
import { CableSizeAndRatingComponent } from './components/cable-size-and-rating/cable-size-and-rating.component';
import { CableTemperatureComponent } from './components/cable-temperature/cable-temperature.component';
import { CablePhaseComponent } from './components/cable-phase/cable-phase.component';
import { CableNeutralConductorSizingComponent } from './components/cable-neutral-conductor-sizing/cable-neutral-conductor-sizing.component';
import { CableComplianceRuleComponent } from './components/cable-compliance-rule/cable-compliance-rule.component';
import { CableEarthFaultDisconnectionLimitComponent } from "./components/cable-earth-fault-disconnection-limit/cable-earth-fault-disconnection-limit.component";
import { CableParallelCablesComponent } from "./components/cable-parallel-cables/cable-parallel-cables.component";
import { GroupedCablesComponent } from './components/grouped-cables/grouped-cables.component';
import { CableArrangementComponent } from './components/cable-arrangement/cable-arrangement.component';
import { CableSupportComponent } from './components/cable-support/cable-support.component';

export const cableRoutes: Route[] = [
  {
    path: '',
    component: CableOldComponent,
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
    CableEarthFaultDisconnectionLimitComponent,
    CableParallelCablesComponent,
    GroupedCablesComponent,
    CableArrangementComponent,
    CableSupportComponent,
  ],
  declarations: [
    CableOldComponent,
    CableTypeComponent,
    CableEuroClassComponent,
    CableInstallationMethodComponent,
    CableLengthComponent,
    CableDepthOfLayComponent,
    CableSoilThermalResistivityComponent,
    CableConfigurationComponent,
    CableDistanceComponent,
    CableSizeAndRatingComponent,
    CableTemperatureComponent,
    CablePhaseComponent,
    CableNeutralConductorSizingComponent,
    CableComplianceRuleComponent,
  ],

  exports: [CableOldComponent],
})
export class ElectricaldomainCableFeatureModule {}
