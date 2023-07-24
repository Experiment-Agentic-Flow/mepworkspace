import { Component, Input, OnDestroy } from '@angular/core';
import { HvacTakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { Observable, Subject } from 'rxjs';


@Component({
  selector: 'mep-hvac-takeoff-panel',
  templateUrl: './hvac-takeoff-panel.component.html',
  styleUrls: ['./hvac-takeoff-panel.component.scss'],
  providers: [HvacTakeoffPanelFacade]
})
export class HvacTakeoffPanelComponent implements OnDestroy {
  @Input() isAutoFittingsEnabled = false;

  unsubscribe$ = new Subject();
  currency$: Observable<string>;

  constructor(
  ) {}

  ngOnInit() {
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
