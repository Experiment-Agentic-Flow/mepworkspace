import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { CustomItem, TicksheetService } from '@hcworkspace/persist';
import { DxFormComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-new-item',
  templateUrl: './new-item.component.html',
  styleUrls: ['./new-item.component.scss']
})
export class NewItemComponent implements OnInit {

  @Input() newItemName;
  @Output() createItem: EventEmitter<CustomItem> = new EventEmitter();
  @Output() cancelItem: EventEmitter<any> = new EventEmitter();

  newItem: CustomItem = {name: '', size: '', price: 0, labor: 0, itemType: false, shortDescription: ''}
  @ViewChild(DxFormComponent) newItemForm: DxFormComponent;
  constructor(private ticksheetService: TicksheetService) { }

  ngOnInit() {
    this.newItem.name = this.newItemName;
    this.initSearchTerm();
  }


  initSearchTerm() {
    this.ticksheetService.onItemToSearch.subscribe(message => {
      this.newItem.name = message;
    });
  }
  onFormSubmit() {
    this.newItem.shortDescription =  this.newItem.itemType? 'pipe' : 'other';
    this.createItem.emit(this.newItem);
    this.newItemForm.instance.resetValues();
  }

  onCancel() {
    this.cancelItem.emit();
    this.newItemForm.instance.resetValues();
  }

}
