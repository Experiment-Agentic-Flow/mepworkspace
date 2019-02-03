import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { PickListViewModel, SystemViewModel } from '../../models/picklist.model';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'mep-picklist-update',
  templateUrl: './picklist-update.component.html',
  styleUrls: ['./picklist-update.component.scss']
})
export class PicklistUpdateComponent implements OnInit {
  @Input() system: SystemViewModel;
  @Output() picklistUpdateVisible: EventEmitter<SystemViewModel> = new EventEmitter();
  constructor(public sanitizer: DomSanitizer) { }

  ngOnInit() {
    const systeminput = this.system;
  }

  editSystem(id: string){
    const x = "hello1";
    //todo: have boolean set to true to show the 2nd screen mep-picklistpart
    this.picklistUpdateVisible.emit(this.system);
  }

  deleteSystem(id: string){
const x = "hello";
  }
}
