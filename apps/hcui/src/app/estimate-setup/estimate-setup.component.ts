import { Component, OnInit } from '@angular/core';
import { Observable, combineLatest, of, merge } from 'rxjs';
import { NavigationService } from '../services/navigation.service';
import { Router, NavigationStart } from '@angular/router';
import { LicenseFacade } from '@hcworkspace/persist';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { PickList } from '@hcworkspace/hcui/picklist/data-access';
import { map, filter } from 'rxjs/operators';

@Component({
  selector: 'mep-estimate-setup',
  templateUrl: './estimate-setup.component.html',
  styleUrls: ['./estimate-setup.component.scss']
})
export class EstimateSetupComponent implements OnInit {
  menuEstimateSetupDataItems$: Observable<{ text: string; link: string; dataTest: string }[]>;
  unassignedScheduleItems$: Observable<PickList[]>;
  isSecondNavMenuVisible$: Observable<boolean>;

  constructor(
    public navigationService: NavigationService,
    public router: Router,
    private licenseFacade: LicenseFacade,
    private scheduleItemsFacde: ScheduleItemsFacade
  ) {
    this.menuEstimateSetupDataItems$ = this.navigationService.menuEstimateSetupItems$;
    this.unassignedScheduleItems$ = this.scheduleItemsFacde.unassignedScheduleItems$;
    const routedToDrawings$ = merge(of(this.router.url.includes('drawings')), this.router.events.pipe(
      filter(event => (event instanceof NavigationStart)),
      map((route: NavigationStart) => route.url.includes('drawings'))
    ));
    this.isSecondNavMenuVisible$ = combineLatest([
      this.licenseFacade.featureScheduleItems$,
      routedToDrawings$]).pipe(
        map(([featureScheduleItems, routedToDrawings]) => featureScheduleItems && !routedToDrawings)
      );
  }

  scheduleItemsFeatureFlag$: Observable<boolean>;

  ngOnInit() {
    this.scheduleItemsFeatureFlag$ = this.licenseFacade.featureScheduleItems$;
  }
}
