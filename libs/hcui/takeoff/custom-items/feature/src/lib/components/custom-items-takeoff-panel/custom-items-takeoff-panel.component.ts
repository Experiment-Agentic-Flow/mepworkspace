import { Component, OnDestroy, OnInit } from '@angular/core';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-custom-items-takeoff-panel',
  templateUrl: './custom-items-takeoff-panel.component.html',
  styleUrls: ['./custom-items-takeoff-panel.component.scss'],
})
export class CustomItemsTakeoffPanelComponent implements OnInit, OnDestroy {
  isDestroyed$ = new Subject<void>();
  takeoffDetail: ActiveTakeoff;
  contentSize: string;

  constructor(
    private customItemsTakeoffFacade: CustomItemsTakeoffFacade,
    private sharedTakeoffFacade: SharedTakeoffFacade
  ) {}

  ngOnInit() {
    this.customItemsTakeoffFacade.contentSize$.pipe(takeUntil(this.isDestroyed$)).subscribe((contentSize) => {
      this.contentSize = contentSize;
    });
    this.sharedTakeoffFacade.activeTakeoff$.pipe(takeUntil(this.isDestroyed$)).subscribe((activeTakeoff) => {
      this.takeoffDetail = activeTakeoff;
    });
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
