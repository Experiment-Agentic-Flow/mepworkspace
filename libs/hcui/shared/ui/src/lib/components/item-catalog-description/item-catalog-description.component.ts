import {Component, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-item-catalog-description',
  templateUrl: './item-catalog-description.component.html',
  styleUrls: ['./item-catalog-description.component.scss'],
})
export class ItemCatalogDescriptionComponent implements OnInit {
  @ViewChild('txtItemDescription') txtItemDescription;

  @Input() form: FormGroup;
  @Input() isFormSubmitted: boolean;

  @Output() itemDescriptionChanged: EventEmitter<string> = new EventEmitter<string>();
  constructor() {}

  ngOnInit() {}

  public get description() {
    return this.form.get('description') || null;
  }

  public get catalogNumber() {
    return this.form.get('catalogNumber') || null;
  }

  handleItemDescriptionChanged($event){
    this.itemDescriptionChanged.emit($event.target.value);
  }
}
