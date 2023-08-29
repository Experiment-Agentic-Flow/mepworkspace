import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-hvac-dimensions-row',
  templateUrl: './hvac-takeoff-dimensions-row.component.html',
  styleUrls: ['./hvac-takeoff-dimensions-row.component.scss'],
})
export class HvacTakeoffDimensionsRowComponent {
  @Input() label1: string;
  @Input() label2: string;

  constructor( ) { 
  }
}
