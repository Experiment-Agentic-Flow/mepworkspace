import { Component, OnInit } from '@angular/core';
import { Observable, combineLatest, of, merge } from 'rxjs';
import { NavigationService } from '../services/navigation.service';
import { Router, NavigationStart, NavigationEnd } from '@angular/router';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { PickList } from '@hcworkspace/hcui/picklist/data-access';
import { map, filter, delay, distinct, mapTo, debounce, debounceTime, tap } from 'rxjs/operators';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access'

@Component({
  selector: 'mep-estimate-setup',
  templateUrl: './estimate-setup.component.html',
  styleUrls: ['./estimate-setup.component.scss']
})
export class EstimateSetupComponent implements OnInit {
  menuEstimateSetupDataItems$: Observable<{ text: string; link: string; dataTest: string }[]>;
  unassignedScheduleItems$: Observable<PickList[]>;
  isSecondNavMenuVisible$: Observable<boolean>;
  scheduleItemsFeatureFlag$: Observable<boolean>;

  constructor(
    public navigationService: NavigationService,
    public router: Router,
    private licenseFacade: LicenseFacade,
    private scheduleItemsFacde: ScheduleItemsFacade,
    private drawingsFacade: DrawingsFacade
  ) {
    this.menuEstimateSetupDataItems$ = this.navigationService.menuEstimateSetupItems$;
    this.unassignedScheduleItems$ = this.scheduleItemsFacde.unassignedScheduleItems$;
    
    const isDrawingsRouteActive$ = merge(
      of(this.router.url.includes('drawings')),
      this.router.events.pipe(
        filter(event => event instanceof NavigationEnd),
        map((route: NavigationEnd) => route.url.includes('drawings'))
      )
    );

    // Stream that fires when:
    // a. Uploaded drawing exists (including no-drawing).
    // b. Conversion started. Purposely ignoring conversion finish to avoid menu visibility toggling in the 1 second delay between conversion finish and drawings emitting.
    const hasDrawings$ = merge(
      this.drawingsFacade.allDrawings$.pipe(map(drawings => drawings.length > 1)),
      this.drawingsFacade.convertingDrawings$.pipe(filter(converting => converting.length > 0), mapTo(true)) 
    );

    this.isSecondNavMenuVisible$ = combineLatest([
      this.licenseFacade.featureScheduleItems$,
      isDrawingsRouteActive$,
      hasDrawings$
    ]).pipe(
      map(([featureScheduleItems, isDrawingsRouteActive, hasDrawings]) => {
        return featureScheduleItems && (!isDrawingsRouteActive || hasDrawings);
      }),
    )
  }

  ngOnInit() {
    this.scheduleItemsFeatureFlag$ = this.licenseFacade.featureScheduleItems$;
  }
}
