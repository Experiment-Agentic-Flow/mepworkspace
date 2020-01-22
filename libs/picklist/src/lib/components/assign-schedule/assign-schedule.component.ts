import { Component, OnInit } from '@angular/core';
import { ScheduleItemsFacade } from 'libs/schedule-items/src/lib/+state/schedule-items/schedule-items.facade';
import { Observable } from 'rxjs';
import { PickListViewModel } from 'libs/schedule-items/src/lib/models/picklist.model';

// import { ScheduleItem } from '../../../../../scheduleitems/src/lib/models/scheduleitem.model';

@Component({
  selector: 'mep-assign-schedule',
  templateUrl: './assign-schedule.component.html',
  styleUrls: ['./assign-schedule.component.scss']
})
export class AssignScheduleComponent implements OnInit {

  unassignedScheduleItems$: Observable<PickListViewModel[]>;

  constructor(private scheduleItemsFacade: ScheduleItemsFacade) { 
    this.unassignedScheduleItems$ = this.scheduleItemsFacade.unassignedScheduleItems$;
  }

  ngOnInit() {
    this.scheduleItemsFacade.loadUnassignedScheduleItems();
  }

}
