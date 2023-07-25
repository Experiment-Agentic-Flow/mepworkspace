import { Component, Input, OnDestroy } from '@angular/core';
import { Observable, Subject } from 'rxjs';


@Component({
  selector: 'mep-hvac-takeoff-panel',
  templateUrl: './hvac-takeoff-panel.component.html',
  styleUrls: ['./hvac-takeoff-panel.component.scss'],
})
export class HvacTakeoffPanelComponent {
  @Input() isAutoFittingsEnabled = false;

  constructor(
  ) {}

  ngOnInit() {
  }

}
