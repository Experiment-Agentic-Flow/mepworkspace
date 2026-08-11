import { Component, ChangeDetectionStrategy } from '@angular/core';
import { LoadCircuitCableSizingComponent } from '../load-circuit-cable-sizing/load-circuit-cable-sizing.component';
import { LoadVoltageDropLimitComponent } from '../load-voltage-drop-limit/load-voltage-drop-limit.component';

@Component({
  selector: 'mep-load-voltage-drop',
  imports: [LoadCircuitCableSizingComponent, LoadVoltageDropLimitComponent],
  templateUrl: './load-voltage-drop.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./load-voltage-drop.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadVoltageDropComponent {}
