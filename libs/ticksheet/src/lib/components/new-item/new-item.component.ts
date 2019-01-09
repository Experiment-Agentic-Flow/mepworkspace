import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CustomItem } from '@hcworkspace/persist';

@Component({
  selector: 'mep-new-item',
  templateUrl: './new-item.component.html',
  styleUrls: ['./new-item.component.scss']
})
export class NewItemComponent implements OnInit {

  @Input() newItemName;
  @Output() createItem: EventEmitter<CustomItem> = new EventEmitter();
  @Output() cancelItem: EventEmitter<any> = new EventEmitter();

  newItem: CustomItem = {name: '', size: '', price: 0, labor: 0}

  constructor() { }

  ngOnInit() {
    this.newItem.name = this.newItemName;
  }

  onFormSubmit() {
    this.createItem.emit(this.newItem);
  }

  onCancel() {
    this.cancelItem.emit();
  }

}
