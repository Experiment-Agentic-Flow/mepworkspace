import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { TicksheetService, CustomItem, CreateCustomItemModel } from '@hcworkspace/persist';
import { DxFormComponent } from 'devextreme-angular';
import { NewItemViewModel } from '../../models/newitem-model';

@Component({
  selector: 'mep-new-item',
  templateUrl: './new-item.component.html',
  styleUrls: ['./new-item.component.scss']
})


export class NewItemComponent implements OnInit {

  @Input() newItem: NewItemViewModel;
  @Output() createItem: EventEmitter<CreateCustomItemModel> = new EventEmitter();
  @Output() cancelItem: EventEmitter<any> = new EventEmitter();
  @ViewChild(DxFormComponent) newItemForm: DxFormComponent;
  constructor(private ticksheetService: TicksheetService) { }

  ngOnInit() {
    this.initSearchTerm();
  }


  initSearchTerm() {
    this.ticksheetService.onItemToSearch.subscribe(message => {
      this.newItem.itemName = message;
    });
  }
  onFormSubmit() {
    this.newItem.shortDescription =  this.newItem.product ? 'pipe' : 'other';
    this.createItem.emit(this.newItem);
    this.newItemForm.instance.resetValues();
  }

  onCancel() {
    this.cancelItem.emit();
    this.newItemForm.instance.resetValues();
  }

}
