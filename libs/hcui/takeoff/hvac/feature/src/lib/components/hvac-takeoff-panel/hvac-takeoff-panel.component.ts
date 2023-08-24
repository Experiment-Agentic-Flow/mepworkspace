import { Component } from '@angular/core';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { HvacTakeoffFacade } from '@hcworkspace/hcui/takeoff/hvac/data-access';


@Component({
  selector: 'mep-hvac-takeoff-panel',
  templateUrl: './hvac-takeoff-panel.component.html',
  styleUrls: ['./hvac-takeoff-panel.component.scss'],
})
export class HvacTakeoffPanelComponent {

  unsubscribe$ = new Subject<void>();
  takeoffDetail: ActiveTakeoff;

  constructor(
    private hvacTakeoffFacade: HvacTakeoffFacade,
    private coreTakeoffFacade: CoreTakeoffFacade
  ) {}

  onTakeoffItemCommitted() {
    this.hvacTakeoffFacade.takeoffCommitted();
  }

  ngOnInit(): void {
    this.coreTakeoffFacade.activeTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeTakeoff) => {
      this.takeoffDetail = activeTakeoff;
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
