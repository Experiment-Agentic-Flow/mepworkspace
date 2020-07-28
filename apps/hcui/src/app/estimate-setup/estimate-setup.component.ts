import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { NavigationService } from '../services/navigation.service';
import { Router } from '@angular/router';
import { LicenseFacade } from '@hcworkspace/persist';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { PickListViewModel } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-estimate-setup',
  templateUrl: './estimate-setup.component.html',
  styleUrls: ['./estimate-setup.component.scss']
})
export class EstimateSetupComponent implements OnInit {
  menuEstimateSetupDataItems$: Observable<{ text: string; link: string; dataTest: string }[]>;
  unassignedScheduleItems$: Observable<PickListViewModel[]>;

  constructor(
    public navigationService: NavigationService,
    public router: Router,
    private licenseFacade: LicenseFacade,
    private scheduleItemsFacde: ScheduleItemsFacade
  ) {
    this.menuEstimateSetupDataItems$ = this.navigationService.menuEstimateSetupItems$;
    this.unassignedScheduleItems$ = this.scheduleItemsFacde.unassignedScheduleItems$;
  }

  scheduleItemsFeatureFlag$: Observable<boolean>;

  ngOnInit() {
    this.scheduleItemsFeatureFlag$ = this.licenseFacade.featureScheduleItems$;
  }
}
