import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { SharedTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-libary-takeoff-panel',
  templateUrl: './library-takeoff-panel.component.html',
  styleUrls: ['./library-takeoff-panel.component.scss'],
})
export class LibraryTakeoffPanelComponent implements OnDestroy {
  @Input() panelHeight = 'calc(100vh - 86px)';
  @Input() panelTopPosition: string = '39px';

  @Output() takeoffCancelled = new EventEmitter<void>();

  activeTakeoff: ActiveTakeoff;

  isTakeoffLoaded$ = this.sharedTakeoffFacade.isTakeoffLoaded$;

  unsubscribe$ = new Subject();

  get description() {
    return this.activeTakeoff.description;
  }
  get catalogNumber() {
    return this.activeTakeoff.catalogNumber;
  }

  constructor(private sharedTakeoffFacade: SharedTakeoffFacade, takeoffPanelFacade: TakeoffPanelFacade) {
    this.sharedTakeoffFacade.activeTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeTakeoff) => {
      this.activeTakeoff = activeTakeoff;
    });

    takeoffPanelFacade.cancelTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.activeTakeoff = undefined;
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
