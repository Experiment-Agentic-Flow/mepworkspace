import { Component, Input, OnDestroy } from '@angular/core';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-assembly-takeoff-panel',
  templateUrl: './assembly-takeoff-panel.component.html',
  styleUrls: ['./assembly-takeoff-panel.component.scss'],
})
export class AssemblyTakeoffPanelComponent implements OnDestroy {
  @Input() panelHeight = 'calc(100vh - 86px)';
  @Input() panelTopPosition: string = '39px';

  isDestroyed$ = new Subject<void>();
  isTakeoffLoaded$ = this.sharedTakeoffFacade.isTakeoffLoaded$;

  takeoffDetail: ActiveTakeoff;

  constructor(private sharedTakeoffFacade: SharedTakeoffFacade) {}

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
