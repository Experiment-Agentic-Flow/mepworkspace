import { Component, Input, OnDestroy } from '@angular/core';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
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

  activeTakeoff: ActiveTakeoff;

  isTakeoffLoaded$ = this.sharedTakeoffFacade.isTakeoffLoaded$;

  unsubscribe$ = new Subject();

  get description() {
    return this.activeTakeoff.description;
  }
  get catalogNumber() {
    return this.activeTakeoff.catalogNumber;
  }
  get measureType() {
    return this.activeTakeoff.measureType;
  }
  get count() {
    return this.activeTakeoff.count;
  }
  get length() {
    return this.activeTakeoff.length;
  }

  constructor(private sharedTakeoffFacade: SharedTakeoffFacade) {
    this.sharedTakeoffFacade.activeTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeTakeoff) => {
      this.activeTakeoff = activeTakeoff;
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
