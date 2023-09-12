import { Component } from '@angular/core';
import { FieldWrapper } from '@ngx-formly/core';

@Component({
  selector: 'formly-wrapper-panel',
  templateUrl: './custom-wrapper.component.html',
  styleUrls: ['./custom-wrapper.component.scss']
})
export class CustomFieldWrapperComponent extends FieldWrapper {
  constructor() {
    super();
  }
}