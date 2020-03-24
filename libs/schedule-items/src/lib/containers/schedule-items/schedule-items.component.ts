import { Component, ViewChild } from '@angular/core';
import { ScheduleItemsFacade } from '../../+state/schedule-items/schedule-items.facade';
import { map } from 'rxjs/operators';
import { ScheduleItemsListComponent } from '../../components/schedule-items-list/schedule-items-list.component';
import { Observable, BehaviorSubject } from 'rxjs';
import { ScheduleItemsNavigationService } from '../../application-services/schedule-items-navigation.service';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-scheduleitems',
  templateUrl: './schedule-items.component.html',
  styleUrls: ['./schedule-items.component.scss']
})
export class ScheduleItemsComponent {
  @ViewChild(ScheduleItemsListComponent, { static: false }) scheduleItemsListComponent;

  showExportOption$: Observable<boolean>;
  nextLocation$: Observable<string[]>;
  disableNextBtn$: BehaviorSubject<boolean>;

  constructor(private scheduleItemsFacade: ScheduleItemsFacade, navService: ScheduleItemsNavigationService, public router: Router) {
    this.nextLocation$ = navService.menuEstimateSetupItems$.pipe(
      map(items => items.filter(i => i.id === 'estimateSetupSystems').map(i => "/" + i.link))
    );

    this.showExportOption$ = this.scheduleItemsFacade.scheduleItems$.pipe(
      map(si => si.length > 0)
    );

    this.disableNextBtn$ = new BehaviorSubject(false);
  }

  exportToExcel() {
    this.scheduleItemsListComponent.exportToExcel();
  }

  private setupLinks(enable: boolean) {
    this.disableNextBtn$.next(!enable);
  }
}
