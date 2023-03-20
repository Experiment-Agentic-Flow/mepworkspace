import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-item-description',
  templateUrl: './item-description.component.html',
  styleUrls: ['./item-description.component.scss'],
})
export class ItemDescriptionComponent {
  @Input() form: FormGroup;
  @Input() description: string;
  @Input() isEditable = false;
  @Input() isMultiLine = false;
  @Input() isRequired = false;
  @Input() placeholder = '';

  @Output() itemDescriptionChanged = new EventEmitter<string>();

  get descriptionControl() {
    return this.form.get('description') || null;
  }

  constructor() {}

  handleItemDescriptionChanged($event) {
    this.itemDescriptionChanged.emit($event);
  }
}
