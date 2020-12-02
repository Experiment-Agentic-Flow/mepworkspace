import { Component, ViewChild } from '@angular/core';
import { ScheduleItemsFacade } from '../../+state/schedule-items/schedule-items.facade';
import { map } from 'rxjs/operators';
import { ScheduleItemsListComponent } from '../../components/schedule-items-list/schedule-items-list.component';
import { Observable } from 'rxjs';
import { ScheduleItemsNavigationService } from '../../application-services/schedule-items-navigation.service';
import { Router } from '@angular/router';
import { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

@Component({
  selector: 'mep-scheduleitems',
  templateUrl: './schedule-items.component.html',
  styleUrls: ['./schedule-items.component.scss']
})
export class ScheduleItemsComponent {
  @ViewChild(ScheduleItemsListComponent) scheduleItemsListComponent;

  showExportOption$: Observable<boolean>;
  nextLocation$: Observable<string[]>;
  disableNextBtn$: Observable<boolean>;
  hideSystems$: Observable<boolean>;
  takeoffLink$: Observable<string[]>;

  constructor(private scheduleItemsFacade: ScheduleItemsFacade, navService: ScheduleItemsNavigationService, public router: Router) {
    this.nextLocation$ = navService.menuEstimateSetupItems$.pipe(
      map(items => items.filter(i => i.id === 'estimateSetupSystems').map(i => "/" + i.link))
    );

    this.showExportOption$ = this.scheduleItemsFacade.scheduleItems$.pipe(
      map(si => si.length > 0)
    );

    this.disableNextBtn$ = this.scheduleItemsFacade.anyPendingOptimisticEdits$;

    this.takeoffLink$ = navService.menuItems$.pipe(
      map(items => items.filter(i => i.link === '/takeoff' || i.link === '/ticksheet').map(i => i.link))
    );
    this.hideSystems$ = navService.hideSystems$;
  }

  exportToExcel() {
    this.scheduleItemsListComponent.exportToExcel();
  }
}
export function clickButton(fixture: ComponentFixture<any>, selector: string) {
  const button: HTMLButtonElement = fixture.debugElement.query(By.css(selector)).nativeElement;
  button.click();
  fixture.detectChanges(); 
}