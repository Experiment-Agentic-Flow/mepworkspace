import { Component, OnInit, OnDestroy } from '@angular/core';
import { takeWhile } from 'rxjs/operators';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { PicklistsFacade, PickList } from '@hcworkspace/hcui/picklist/data-access';

@Component({
  selector: 'mep-assign-schedule',
  templateUrl: './assign-schedule.component.html',
  styleUrls: ['./assign-schedule.component.scss']
})
export class AssignScheduleComponent implements OnInit, OnDestroy {
  unassignedScheduleItems: PickList[];
  selectedScheduleItems: PickList[];

  creating$ = this.picklistFacade.creating$;
  alive = true;

  constructor(private scheduleItemsFacade: ScheduleItemsFacade, private picklistFacade: PicklistsFacade) {
    this.scheduleItemsFacade.unassignedScheduleItems$.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.unassignedScheduleItems = x;
      this.selectedScheduleItems = [];
      this.scheduleItemsFacade.setSelectedScheduleItems(this.selectedScheduleItems);
    });

    this.scheduleItemsFacade.SelectedScheduleItems$.pipe(takeWhile(() => this.alive)).subscribe(
      x => (this.selectedScheduleItems = x)
    );
  }

  ngOnInit() {
    this.scheduleItemsFacade.loadUnassignedScheduleItems();
  }

  ngOnDestroy() {
    // When user goes estimate1 -> estimates -> estimate2: reset this so UnassignedScheduleItemsGuard can determine if user should be forced to /systems
    this.scheduleItemsFacade.resetUnassignedScheduleItems();
    this.alive = false;
  }

  selectScheduleItemClick(event, item: PickList) {
    if (!event.event) return; // Break if this was not triggered by click

    const indexOfItem = this.selectedScheduleItems.findIndex(scheduleItem => scheduleItem.id === item.id);

    if (indexOfItem > -1) {
      this.selectedScheduleItems.splice(indexOfItem, 1);
    } else {
      this.selectedScheduleItems.push(item);
    }

    this.scheduleItemsFacade.setSelectedScheduleItems(this.selectedScheduleItems);
  }

  selectedItemContains(item: PickList) {
    return this.selectedScheduleItems.some(x => x.id === item.id);
  }

  toggleSelectAll(event) {
    if (!event.event) return; // Break if this was not triggered by click

    if (this.unassignedScheduleItems.length === this.selectedScheduleItems.length) {
      // All are currently selected
      this.selectedScheduleItems = []; // empty list
    } else {
      this.selectedScheduleItems = [];
      this.unassignedScheduleItems.forEach(item => {
        this.selectedScheduleItems.push(item);
      });
    }

    this.scheduleItemsFacade.setSelectedScheduleItems(this.selectedScheduleItems);
  }
}
