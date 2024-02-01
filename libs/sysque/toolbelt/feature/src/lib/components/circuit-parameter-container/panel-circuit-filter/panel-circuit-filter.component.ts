import { Component } from '@angular/core';

@Component({
  selector: 'sysque-panel-circuit-filter',
  templateUrl: './panel-circuit-filter.component.html',
  styleUrls: ['./panel-circuit-filter.component.scss'],
})
export class PanelCircuitFilterComponent {

  panels = ['panel1', 'panel2', 'panel3'];
  voltages = ['voltage1', 'voltage2', 'voltage3'];
  phases = ['phase1', 'phase2', 'phase3'];

  onPanelValueChanged(e: any) {
    console.log(e);
  }

  onPhaseValueChanged(e: any) {
    console.log(e);
  }

  onVoltageValueChanged(e: any) {
    console.log(e);
  }
}
