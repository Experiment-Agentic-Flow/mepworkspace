import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Route } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SupplyComponentModus } from './components/supply/supply.modus.component';
import { SupplyComponent } from './components/supply/supply.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatRadioModule, MAT_RADIO_DEFAULT_OPTIONS } from '@angular/material/radio';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

import { SupplyPhaseComponent } from './components/supply-phase/supply-phase.component';
import { SupplyFrequencyComponent } from './components/supply-frequency/supply-frequency.component';
import { SupplyVoltageComponent } from './components/supply-voltage/supply-voltage.component';
import { SupplyVoltageModusComponent } from './components/supply-voltage/supply-voltage-modus';
import { SupplyPhaseConductorSizingComponent } from './components/supply-phase-conductor-sizing/supply-phase-conductor-sizing.component';
import { SupplyParallelSuppliesComponent } from './components/supply-parallel-supplies/supply-parallel-supplies.component';
import { SupplySystemComponent } from './components/supply-system/supply-system.component';
import { SupplyVoltagedropsettingComponent } from './components/supply-voltagedropsetting/supply-voltagedropsetting.component';
import { SupplyFaultLevelsComponent } from './components/supply-fault-levels/supply-fault-levels.component';
import { SupplyFaultLevelsComponentSd } from './components/supply-fault-levels/supply-fault-levels-sd.component';
import { SupplyTnsystemComponent } from './components/supply-tnsystem/supply-tnsystem.component';

import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {MatTableModule} from '@angular/material/table';
import { SupplyOverviewComponent } from './components/supply-overview/supply-overview.component';
import { SupplyConnectionVoltageComponent } from './components/supply-connection-voltage/supply-connection-voltage.component';
import { SupplyPhaseConductorSizingComponentSd } from './components/supply-phase-conductor-sizing/supply-phase-conductor-sizing';
import { SupplyVoltagedropsettingModusComponent } from './components/supply-voltagedropsetting/supply-voltagedrop-setting';
import { SupplyParallelSuppliesModusComponent } from './components/supply-parallel-supplies/supply-parallel-supplies';
import { SupplyPhaseUi } from './components/supply-phase/supply-phase.ui';
import { SupplyConnectionTypeComponent } from './components/supply-connection-type/supply-connection-type.component';
import { SupplySpecificPhaseComponent } from './components/supply-specific-phase/supply-specific-phase.component';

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
    MatToolbarModule,
    MatButtonModule,
    MatSidenavModule,
    MatListModule,
    MatDividerModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    SupplyPhaseUi,
    SupplyConnectionTypeComponent,
    SupplySpecificPhaseComponent
  ],
  declarations: [
    SupplyComponent,
    SupplyComponentModus,
    SupplyPhaseComponent,
    SupplyFrequencyComponent,
    SupplyVoltageComponent,
    SupplyVoltageModusComponent,
    SupplyPhaseConductorSizingComponent,
    SupplyParallelSuppliesComponent,
    SupplySystemComponent,
    SupplyVoltagedropsettingComponent,
    SupplyFaultLevelsComponent,
    SupplyTnsystemComponent,
    SupplyFaultLevelsComponentSd,
    SupplyOverviewComponent,
    SupplyConnectionVoltageComponent,
    SupplyPhaseConductorSizingComponentSd,
    SupplyVoltagedropsettingModusComponent,
    SupplyParallelSuppliesModusComponent,
  ],
  exports: [ SupplyComponent,SupplyComponentModus, ],
  providers: [
    {
      provide: MAT_RADIO_DEFAULT_OPTIONS,
      useValue: { color: 'accent' },
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ElectricaldomainSupplyFeatureModule {}
