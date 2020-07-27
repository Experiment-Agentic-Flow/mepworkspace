import { Component, OnInit, OnDestroy } from '@angular/core';
import { PickListViewModel } from 'libs/schedule-items/src/lib/models/picklist.model';
import { takeWhile } from 'rxjs/operators';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { PicklistsFacade } from '@hcworkspace/hcui/picklist/data-access';

@Component({
  selector: 'mep-assign-schedule',
  templateUrl: './assign-schedule.component.html',
  styleUrls: ['./assign-schedule.component.scss']
})
export class AssignScheduleComponent implements OnInit, OnDestroy {

  unassignedScheduleItems: PickListViewModel[];
  selectedScheduleItems: PickListViewModel[];
  
  creating$ = this.picklistFacade.creating$;
  alive = true;

  constructor(private scheduleItemsFacade: ScheduleItemsFacade, private picklistFacade: PicklistsFacade) { 
    this.scheduleItemsFacade.unassignedScheduleItems$
    .pipe(takeWhile(() => this.alive))
    .subscribe(x => {
      this.unassignedScheduleItems = x;
      this.selectedScheduleItems = [];
      this.scheduleItemsFacade.setSelectedScheduleItems(this.selectedScheduleItems);
    });

    this.scheduleItemsFacade.SelectedScheduleItems$.subscribe(x => this.selectedScheduleItems = x);
  }

  ngOnInit() {
    this.scheduleItemsFacade.loadUnassignedScheduleItems();
  }

  ngOnDestroy() {
    // When user goes estimate1 -> estimates -> estimate2: reset this so UnassignedScheduleItemsGuard can determine if user should be forced to /systems
    this.scheduleItemsFacade.resetUnassignedScheduleItems();
    this.alive = false;
  }

  selectScheduleItemClick(event, item: PickListViewModel) {
    if(!event.event) return; // Break if this was not triggered by click

    let indexOfItem = -1;// = this.selectedScheduleItems.indexOf(item);
    
    // Loop and find index of this item
    for(let i = 0; i < this.selectedScheduleItems.length; i++) {
      if(this.selectedScheduleItems[i].id === item.id) {
        indexOfItem = i;
        i = this.selectedScheduleItems.length;
      }
    }

    if(indexOfItem < 0) { // Wasn't currently selected
      this.selectedScheduleItems.push(item);
    }
    else { // Already selected, remove from selected list
      this.selectedScheduleItems.splice(indexOfItem, 1);
    }

    this.scheduleItemsFacade.setSelectedScheduleItems(this.selectedScheduleItems);
  }

  selectedItemContains(item: PickListViewModel) {
    return this.selectedScheduleItems.some(x => x.id == item.id);
  }

  toggleSelectAll(event) {
    if(!event.event) return; // Break if this was not triggered by click

    if(this.unassignedScheduleItems.length == this.selectedScheduleItems.length) { // All are currently selected
      this.selectedScheduleItems = []; // empty list
    }
    else {
      this.selectedScheduleItems = [];
      this.unassignedScheduleItems.forEach(item => {
        this.selectedScheduleItems.push(item);
      });
    }
    
    this.scheduleItemsFacade.setSelectedScheduleItems(this.selectedScheduleItems);
  }

}
