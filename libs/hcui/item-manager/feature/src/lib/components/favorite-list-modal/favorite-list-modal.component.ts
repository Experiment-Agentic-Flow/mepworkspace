import { Component, Input, ViewChild } from '@angular/core';
import { NgModel } from '@angular/forms';

@Component({
  selector: 'mep-favorite-list-modal',
  templateUrl: './favorite-list-modal.component.html',
  styleUrls: ['./favorite-list-modal.component.scss'],
})
export class FavoriteListModalComponent {
  @Input() formData: any;
  @Input() industryList: [];

  @ViewChild('itemName') itemName: NgModel;

  constructor() {}


  formIsInvalid() {
    if (!this.itemName) {
      return true;
    }
    return !this.formData.submitButtonIsEnabled(this.formData.name.value) || !!this.itemName.errors;
  }

  onSubmit() {
    if (this.formIsInvalid()) {
      return;
    }
    this.formData.primaryCallback(this.formData);
  }
}
