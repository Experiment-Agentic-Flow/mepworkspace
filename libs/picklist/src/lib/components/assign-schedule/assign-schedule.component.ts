import { Component, OnInit } from '@angular/core';
import { ScheduleItemsFacade } from 'libs/schedule-items/src/lib/+state/schedule-items/schedule-items.facade';
import { Observable } from 'rxjs';
import { PickListViewModel } from 'libs/schedule-items/src/lib/models/picklist.model';
import { DxCheckBoxComponent } from 'devextreme-angular';
import { async } from '@angular/core/testing';
import { PicklistsFacade } from '@hcworkspace/persist';

// import { ScheduleItem } from '../../../../../scheduleitems/src/lib/models/scheduleitem.model';

@Component({
  selector: 'mep-assign-schedule',
  templateUrl: './assign-schedule.component.html',
  styleUrls: ['./assign-schedule.component.scss']
})
export class AssignScheduleComponent implements OnInit {

  unassignedScheduleItems: PickListViewModel[];
  selectedScheduleItems: PickListViewModel[];
  
  creating$ = this.picklistFacade.creating$;

  constructor(private scheduleItemsFacade: ScheduleItemsFacade, private picklistFacade: PicklistsFacade) { 
    //this.unassignedScheduleItems$ = this.scheduleItemsFacade.unassignedScheduleItems$;
    this.scheduleItemsFacade.unassignedScheduleItems$.subscribe(x => {
      this.unassignedScheduleItems = x;
      this.selectedScheduleItems = [];
      this.scheduleItemsFacade.setSelectedScheduleItems(this.selectedScheduleItems);
    });

    this.scheduleItemsFacade.SelectedScheduleItems$.subscribe(x => this.selectedScheduleItems = x);
    //this.selectedScheduleItems$ = this.scheduleItemsFacade.SelectedScheduleItems$;
  }

  ngOnInit() {
    this.scheduleItemsFacade.loadUnassignedScheduleItems();
  }

  selectScheduleItemClick(event, item: PickListViewModel) {
    if(!event.event) return; // Break if this was not triggered by click

    var indexOfItem = -1;// = this.selectedScheduleItems.indexOf(item);
    
    // Loop and find index of this item
    for(var i = 0; i < this.selectedScheduleItems.length; i++) {
      if(this.selectedScheduleItems[i].id == item.id) {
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
