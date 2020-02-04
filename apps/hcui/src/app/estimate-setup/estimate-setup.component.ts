import { Component, Renderer2, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { NavigationService } from '../services/navigation.service';
import { Router } from '@angular/router';
import { LicenseFacade } from '@hcworkspace/persist';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { PickListViewModel } from 'libs/schedule-items/src/lib/models/picklist.model';

@Component({
  selector: 'mep-estimate-setup',
  templateUrl: './estimate-setup.component.html',
  styleUrls: ['./estimate-setup.component.scss']
})
export class EstimateSetupComponent implements OnInit {
  menuEstimateSetupDataItems$: Observable<{ text: string, link: string, dataTest: string }[]>;
  unassignedScheduleItems$: Observable<PickListViewModel[]>;

  constructor(public navigationService: NavigationService, public router: Router, private licenseFacade: LicenseFacade, 
    private scheduleItemsFacde: ScheduleItemsFacade) {
      this.menuEstimateSetupDataItems$ = navigationService.menuEstimateSetupItems$;
      this.unassignedScheduleItems$ = scheduleItemsFacde.unassignedScheduleItems$;
    }


    scheduleItemsFeatureFlag$: Observable<boolean>;

    ngOnInit() {
      this.scheduleItemsFeatureFlag$ = this.licenseFacade.featureScheduleItems$;
    }

}
