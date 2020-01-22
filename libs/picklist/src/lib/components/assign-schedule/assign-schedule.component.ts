import { Component, OnInit } from '@angular/core';
import { ScheduleItemsFacade } from 'libs/schedule-items/src/lib/+state/schedule-items/schedule-items.facade';
import { Observable } from 'rxjs';
import { PickListViewModel } from 'libs/schedule-items/src/lib/models/picklist.model';
// import { ScheduleItem } from '../../../../../scheduleitems/src/lib/models/scheduleitem.model';

// import { ScheduleItem } from '../../../../../scheduleitems/src/lib/models/scheduleitem.model';

@Component({
  selector: 'mep-assign-schedule',
  templateUrl: './assign-schedule.component.html',
  styleUrls: ['./assign-schedule.component.scss']
})
export class AssignScheduleComponent implements OnInit {

  assignScheduleItemList$: Observable<PickListViewModel[]>;
  assignScheduleItemList = [];

  constructor(private scheduleItemsFacade: ScheduleItemsFacade) { }

  ngOnInit() {

      this.scheduleItemsFacade.loadUnassignedScheduleItems();
      // this.assignScheduleItemList$ = 
      this.scheduleItemsFacade.unassignedScheduleItems$.subscribe(unassignedScheduleItems => console.log(unassignedScheduleItems));

      // temp mock data for schedule items list
      this.assignScheduleItemList = 
        [
          {
            "estimateId": "7cb93d7d-0fc9-41cb-ac61-03b2cb7c44b8",
            "fittingEntryId": "cust_f39e1f49-5a52-4c5b-82e3-b27fb7ae553b",
            "picklistId": "a166b4ad-f2aa-4729-b497-dcb41e1d38a8",
            "picklistName": "Plumbing Fixtures",
            "context": 2,
            "origin": 0,
            "itemName": "ball valve",
            "laborHours": 0.0,
            "unitPrice": 0.0,
            "originDescription": null,
            "isLengthBased": false
          },
          {
            "estimateId": "7cb93d7d-0fc9-41cb-ac61-03b2cb7c44b8",
            "fittingEntryId": "cust_f39e1f49-5a52-4c5b-82e3-b27fb7ae553b",
            "picklistId": "a166b4ad-f2aa-4729-b497-dcb41e1d38a8",
            "picklistName": "Equipment",
            "context": 2,
            "origin": 0,
            "itemName": "drill press",
            "laborHours": 0.0,
            "unitPrice": 0.0,
            "originDescription": null,
            "isLengthBased": false
          },
          {
            "estimateId": "7cb93d7d-0fc9-41cb-ac61-03b2cb7c44b8",
            "fittingEntryId": "cust_f39e1f49-5a52-4c5b-82e3-b27fb7ae553b",
            "picklistId": "a166b4ad-f2aa-4729-b497-dcb41e1d38a8",
            "picklistName": "Miscellaneous",
            "context": 2,
            "origin": 0,
            "itemName": "leather sofa",
            "laborHours": 0.0,
            "unitPrice": 0.0,
            "originDescription": null,
            "isLengthBased": false
          }
      ]

  }

}
