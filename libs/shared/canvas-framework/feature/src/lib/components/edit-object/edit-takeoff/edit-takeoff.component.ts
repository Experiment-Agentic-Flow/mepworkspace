import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { TakeoffProperties } from '@hcworkspace/data-models/estimate-models';


@Component({
  selector: 'mep-edit-takeoff',
  templateUrl: './edit-takeoff.component.html',
  styleUrls: ['./edit-takeoff.component.css']
})
export class EditTakeoffComponent implements OnInit {

  @Input() takeoffProperties: TakeoffProperties;
  @Input() takeoffItems;
  @Output() takeoffChanged = new EventEmitter<TakeoffProperties>();

  constructor() { }

  ngOnInit() {
    if (this.takeoffItems === undefined) {
      this.takeoffItems = [
        {
          id: '',
          name: 'none',
          icon: 'far fa-meh',
          color: '#d1d1d1'
        }
      ];
    }
  }

  onTakeoffItemChanged(event) {
    this.setTakeoffItemById(event.value);
  }

  setTakeoffItemById(itemId) {
    for (const item of this.takeoffItems) {
      if (item.id === itemId) {
        this.takeoffProperties.takeoffItem.id = itemId;
        this.takeoffProperties.takeoffItem.name = item.name;
        this.applyChanges();
      }
    }
  }

  applyChanges() {
    this.takeoffChanged.emit(this.takeoffProperties);
  }

}
