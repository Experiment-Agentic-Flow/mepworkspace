import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-item-catalog-description',
  templateUrl: './item-catalog-description.component.html',
  styleUrls: ['./item-catalog-description.component.scss']
})
export class ItemCatalogDescriptionComponent implements OnInit {
  @ViewChild('txtItemDescription') txtItemDescription;

  @Input() parentForm: FormGroup;
  @Input() isFormSubmitted: boolean;

  constructor() {}

  ngOnInit() {}

  public get description() {
    return this.parentForm.get('description') || null;
  }

  public get catalogNumber() {
    return this.parentForm.get('catalogNumber') || null;
  }
}
