import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { SystemViewModel, PickListViewModel } from '@hcworkspace/persist';

@Component({
  selector: 'mep-picklist-update',
  templateUrl: './picklist-update.component.html',
  styleUrls: ['./picklist-update.component.scss']
})
export class PicklistUpdateComponent implements OnInit {
  @Input() system: SystemViewModel;
  @Input() allpicklists: PickListViewModel[];
  @Output() picklistUpdateVisible: EventEmitter<SystemViewModel> = new EventEmitter();
  @Output() deleteSystemSelected: EventEmitter<SystemViewModel> = new EventEmitter();
  systempicklists: PickListViewModel[];
  constructor(public sanitizer: DomSanitizer) { }

  ngOnInit() {
    //for debugging
    //const systeminput = this.system;
    if (this.allpicklists) {
      this.systempicklists = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) !== -1);
    }

  }

  editSystem(system: SystemViewModel) {
    this.picklistUpdateVisible.emit(system);
  }

  deleteSystem(system: SystemViewModel) {
    system.delete = true;
    this.deleteSystemSelected.emit(system);
  }
}
