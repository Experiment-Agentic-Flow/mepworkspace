import { Component, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ScheduleItemsFacade } from '../../+state/schedule-items/schedule-items.facade';
import { ScheduleItem } from '../../models/schedule-item.model';
import { map } from 'rxjs/operators';
import { ScheduleItemsListComponent } from '../../components/schedule-items-list/schedule-items-list.component';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-scheduleitems',
  templateUrl: './schedule-items.component.html',
  styleUrls: ['./schedule-items.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScheduleItemsComponent {

  @ViewChild(ScheduleItemsListComponent, {static: false}) scheduleItemsListComponent;

  showExportOption$: Observable<boolean>;

  constructor(private scheduleItemsFacade: ScheduleItemsFacade) {
    this.showExportOption$ = this.scheduleItemsFacade.scheduleItems$.pipe(
      map(si => si.length > 0)
    );
  }

  exportToExcel() {
    this.scheduleItemsListComponent.exportToExcel();
  }
}