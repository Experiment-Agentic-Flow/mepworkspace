import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { SystemViewModel, PickListViewModel, PickListViewModelClass } from '@hcworkspace/persist';

@Component({
  selector: 'mep-picklist-update',
  templateUrl: './picklist-update.component.html',
  styleUrls: ['./picklist-update.component.scss']
})
export class PicklistUpdateComponent implements OnInit {
  @Input() system: SystemViewModel;
  @Input() allpicklists: PickListViewModel[];
  //@Output() picklistUpdateVisible: EventEmitter<SystemViewModel> = new EventEmitter();
  //@Output() deleteSystemSelected: EventEmitter<SystemViewModel> = new EventEmitter();
  systempicklists: PickListViewModel[];
  constructor(public sanitizer: DomSanitizer) { }

  ngOnInit() {
    if (this.allpicklists) {
      // this.systempicklists = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) !== -1);
      this.systempicklists = this.allpicklists.filter(x => x.systemOrder.some(y => y.systemId === this.system.id));
      this.systempicklists.sort( (a, b) => this.compare(a, b) );

      // this.systempicklists = new Array<PickListViewModel>();
      // this.allpicklists.forEach(y => {
      //   if(y.systemOrder.find(z => z.systemId === this.system.id)) {
      //     this.systempicklists.push(y);
      //   }
      // });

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

  // editSystem(system: SystemViewModel) {
  //   this.picklistUpdateVisible.emit(system);
  // }

  // deleteSystem(system: SystemViewModel) {
  //   system.delete = true;
  //   this.deleteSystemSelected.emit(system);
  // }



   
}
