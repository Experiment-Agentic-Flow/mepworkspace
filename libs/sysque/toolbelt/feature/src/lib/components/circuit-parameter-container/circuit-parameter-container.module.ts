/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CircuitParameterContainerComponent } from './circuit-parameter-container.component';
import { SysqueSelectBoxModule } from '../../../../../../shared/ui/src/lib/components/sysque-select-box';
import { CircuitFilterModule } from './circuit-filter';
import { ConduitFilterModule } from './conduit-filter';
import { ContainmentFilterModule } from './containment-filter';
import { PanelCircuitFilterModule } from './panel-circuit-filter';

@NgModule({
  declarations: [
    // CircuitParameterContainerComponent
  ],
  imports: [
    CommonModule,
    // SysqueSelectBoxModule,
    // CircuitFilterModule,
    // ConduitFilterModule,
    // ContainmentFilterModule,
    // PanelCircuitFilterModule
  ],
  exports: [
    // CircuitParameterContainerComponent
  ]
})
export class CircuitParameterContainerModule { }