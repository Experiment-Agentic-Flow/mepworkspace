import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-custom-item-description',
  templateUrl: './custom-item-description.component.html',
  styleUrls: ['./custom-item-description.component.scss']
})
export class CustomItemDescriptionComponent implements OnInit {
  @ViewChild('txtItemDescription') txtItemDescription;

  @Input() attachToForm: FormGroup;
  @Input() isFormSubmitted: boolean;

  constructor() {}

  ngOnInit() {}

  public get description() {
    return this.attachToForm.get('description') || null;
  }

  public get catalogNumber() {
    return this.attachToForm.get('catalogNumber') || null;
  }
}
