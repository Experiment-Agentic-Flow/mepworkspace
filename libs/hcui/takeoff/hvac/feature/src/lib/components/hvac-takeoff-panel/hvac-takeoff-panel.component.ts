import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { HvacTakeoffFacade } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { HvacTakeoffToolbarOptions } from '../../models/HvacTakeoffToolbarOptions';

@Component({
  selector: 'mep-hvac-takeoff-panel',
  templateUrl: './hvac-takeoff-panel.component.html',
  styleUrls: ['./hvac-takeoff-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HvacTakeoffPanelComponent {
  unsubscribe$ = new Subject<void>();
  takeoffDetail: ActiveTakeoff;
  activeToolbarOption = HvacTakeoffToolbarOptions.Dimensions;
  private coreTakeoffApi = inject(CoreTakeoffApi);

  constructor(private hvacTakeoffFacade: HvacTakeoffFacade) {}

  onTakeoffItemCommitted() {
    this.hvacTakeoffFacade.takeoffCommitted();
  }

  ngOnInit(): void {
    this.coreTakeoffApi.activeTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeTakeoff) => {
      this.takeoffDetail = activeTakeoff;
      //To make sure Dimensions is the default tab when opening the takeoff panel
      if (!this.takeoffDetail.id) {
        this.activeToolbarOption = HvacTakeoffToolbarOptions.Dimensions;
      }
    });
  }

  onActiveToolbarOptionChange(e) {
    this.activeToolbarOption = e;
  }

  get toolbarOptions() {
    return HvacTakeoffToolbarOptions;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
