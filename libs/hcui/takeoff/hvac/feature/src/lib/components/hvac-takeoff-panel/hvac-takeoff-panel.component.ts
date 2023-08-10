import { Component } from '@angular/core';
import { HvacTakeoffFacade } from '@hcworkspace/hcui/takeoff/hvac/data-access';


@Component({
  selector: 'mep-hvac-takeoff-panel',
  templateUrl: './hvac-takeoff-panel.component.html',
  styleUrls: ['./hvac-takeoff-panel.component.scss'],
})
export class HvacTakeoffPanelComponent {

  constructor(private hvacTakeoffFacade: HvacTakeoffFacade
  ) {}

  onTakeoffItemCommitted() {
    this.hvacTakeoffFacade.takeoffCommitted();
  }

  onTakeoffItemCancelled() {
  }

}
