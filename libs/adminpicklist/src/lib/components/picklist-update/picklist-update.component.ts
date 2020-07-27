import { Component, OnInit, Input, OnDestroy } from '@angular/core';
import { takeWhile } from 'rxjs/operators';
import { SystemViewModel, PickListViewModel,  } from '@hcworkspace/data-models/estimate-models';
import { PicklistService } from '@hcworkspace/hcui/picklist/data-access';

@Component({
  selector: 'mep-picklist-update',
  templateUrl: './picklist-update.component.html',
  styleUrls: ['./picklist-update.component.scss']
})
export class PicklistUpdateComponent implements OnInit, OnDestroy {
  @Input() system: SystemViewModel;
  @Input() allpicklists: PickListViewModel[];
  systempicklists: PickListViewModel[];
  alive = true;
  constructor(private picklistService: PicklistService) { }

  ngOnInit() {
    this.monitorAllPicklistsSentToUpdate();
    if (this.allpicklists) {
      this.systempicklists = this.allpicklists.filter(x => x.systemOrder.some(y => y.systemId === this.system.id));
      this.systempicklists.sort( (a, b) => this.compare(a, b) );

    }
  }

  compare(a: PickListViewModel, b: PickListViewModel) {
    const targetA = a.systemOrder.find( x => x.systemId === this.system.id);
    const targetB = b.systemOrder.find( x => x.systemId === this.system.id);
    if (targetA.order < targetB.order) {
      return -1;
    }
    if (targetA.order > targetB.order) {
      return 1;
    }
    return 0;
  }

  monitorAllPicklistsSentToUpdate(){
    this.picklistService.allPicklistsToUpdate$.pipe(takeWhile(() => this.alive)).subscribe(picklistsReverted => {
      if (picklistsReverted) {
        this.allpicklists = picklistsReverted;
      }
    });
  }


  ngOnDestroy() {
    this.alive = false;
  }
   
}
