import { Component, Input } from '@angular/core';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';

@Component({
  selector: 'mep-assembly-takeoff-panel',
  templateUrl: './assembly-takeoff-panel.component.html',
  styleUrls: ['./assembly-takeoff-panel.component.scss'],
})
export class AssemblyTakeoffPanelComponent {
  isTakeoffLoaded$ = this.sharedTakeoffFacade.isTakeoffLoaded$;

  constructor(private sharedTakeoffFacade: SharedTakeoffFacade) {}
 
}
