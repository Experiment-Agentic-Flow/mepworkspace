import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadCircuitCableSizingComponent } from '../load-circuit-cable-sizing/load-circuit-cable-sizing.component';

@Component({
  selector: 'mep-load-voltage-drop',
  standalone: true,
  imports: [
    CommonModule,
    LoadCircuitCableSizingComponent
  ],
  templateUrl: './load-voltage-drop.component.html',
  styleUrls: ['./load-voltage-drop.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadVoltageDropComponent {}