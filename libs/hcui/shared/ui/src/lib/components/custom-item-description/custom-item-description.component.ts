import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-custom-item-description',
  templateUrl: './custom-item-description.component.html',
  styleUrls: ['./custom-item-description.component.scss']
})
export class CustomItemDescriptionComponent implements OnInit, OnDestroy {
  @ViewChild('txtItemDescription') txtItemDescription;

  @Input() customItemForm: FormGroup;
  alive = true;
  isFormSubmitted = false;

  public get description() {
    return this.customItemForm.get('description') || null;
  }

  public get catalogNumber() {
    return this.customItemForm.get('catalogNumber') || null;
  }

  constructor() {}

  ngOnInit() {}

  public ngOnDestroy(): void {
    this.alive = false;
  }
}
