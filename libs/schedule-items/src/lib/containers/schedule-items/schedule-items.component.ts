import { Component, OnDestroy, ViewChild } from '@angular/core';
import { ScheduleItemsFacade } from '../../+state/schedule-items/schedule-items.facade';
import { ScheduleItem } from '../../models/schedule-item.model';
import { takeWhile } from 'rxjs/operators';
import { ScheduleItemsListComponent } from '../../components/schedule-items-list/schedule-items-list.component';

@Component({
  selector: 'mep-scheduleitems',
  templateUrl: './schedule-items.component.html',
  styleUrls: ['./schedule-items.component.scss']
})
export class ScheduleItemsComponent implements OnDestroy {

  @ViewChild(ScheduleItemsListComponent, {static: false}) scheduleItemsListComponent;

  scheduleItems: ScheduleItem[] = [];
  private isAlive = true;

  constructor(private scheduleItemsFacade: ScheduleItemsFacade) {
    this.scheduleItemsFacade.scheduleItems$.pipe(
      takeWhile(() => this.isAlive)
    ).subscribe(si => this.scheduleItems = [...si]);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  exportToExcel() {
    this.scheduleItemsListComponent.exportToExcel();
  }
}