import { Component, OnInit } from '@angular/core';
import { ScheduleItemsFacade } from 'libs/schedule-items/src/lib/+state/schedule-items/schedule-items.facade';
import { Observable } from 'rxjs';
import { PickListViewModel } from 'libs/schedule-items/src/lib/models/picklist.model';
import { DxCheckBoxComponent } from 'devextreme-angular';
import { async } from '@angular/core/testing';

// import { ScheduleItem } from '../../../../../scheduleitems/src/lib/models/scheduleitem.model';

@Component({
  selector: 'mep-assign-schedule',
  templateUrl: './assign-schedule.component.html',
  styleUrls: ['./assign-schedule.component.scss']
})
export class AssignScheduleComponent implements OnInit {

  unassignedScheduleItems: PickListViewModel[];
  selectedScheduleItems: string[];

  constructor(private scheduleItemsFacade: ScheduleItemsFacade) { 
    //this.unassignedScheduleItems$ = this.scheduleItemsFacade.unassignedScheduleItems$;
    this.scheduleItemsFacade.unassignedScheduleItems$.subscribe(x => this.unassignedScheduleItems = x);

    this.scheduleItemsFacade.SelectedScheduleItems$.subscribe(x => this.selectedScheduleItems = x);
    //this.selectedScheduleItems$ = this.scheduleItemsFacade.SelectedScheduleItems$;
  }

  ngOnInit() {
    this.scheduleItemsFacade.loadUnassignedScheduleItems();
  }

  selectScheduleItemClick(event, id) {
    if(!event.event) return; // Break if this was not triggered by click
    var indexOfItem = this.selectedScheduleItems.indexOf(id);
    if(indexOfItem < 0) { // Wasn't currently selected
      this.selectedScheduleItems.push(id);
    }
    else { // Already selected, remove from selected list
      this.selectedScheduleItems.splice(indexOfItem, 1);
    }
    this.scheduleItemsFacade.setSelectedScheduleItems(this.selectedScheduleItems);
  }

  toggleSelectAll(event) {
    if(!event.event) return; // Break if this was not triggered by click

    if(this.unassignedScheduleItems.length == this.selectedScheduleItems.length) { // All are currently selected
      this.selectedScheduleItems = []; // empty list
    }
    else {
      this.selectedScheduleItems = [];
      this.unassignedScheduleItems.forEach(item => {
        this.selectedScheduleItems.push(item.id);
      });
    }
    
    this.scheduleItemsFacade.setSelectedScheduleItems(this.selectedScheduleItems);
  }

}
