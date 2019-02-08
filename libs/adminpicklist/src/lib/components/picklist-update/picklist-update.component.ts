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
  @Input() allpicklists:PickListViewModel[];
  @Output() picklistUpdateVisible: EventEmitter<SystemViewModel> = new EventEmitter();
  @Output() deleteSystemSelected: EventEmitter<string> = new EventEmitter();
  systempicklists: PickListViewModel[];
  constructor(public sanitizer: DomSanitizer) { }

  ngOnInit() {
    //for debugging
    //const systeminput = this.system;
    this.systempicklists = this.allpicklists.filter(x=>x.systems.indexOf(this.system.id) !== -1);

  }

  editSystem(id: string){
    //todo: have boolean set to true to show the 2nd screen mep-picklistpart
    this.picklistUpdateVisible.emit(this.system);
  }

  deleteSystem(id: string){  
   this.deleteSystemSelected.emit(id);
  }
}
