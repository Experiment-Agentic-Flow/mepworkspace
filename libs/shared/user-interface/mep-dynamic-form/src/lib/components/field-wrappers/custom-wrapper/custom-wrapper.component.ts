import { Component } from '@angular/core';
import { FieldWrapper, FormlyFieldConfig, FormlyFieldProps } from '@ngx-formly/core';

@Component({
  selector: 'mep-dynamic-custom-wrapper',
  templateUrl: './custom-wrapper.component.html',
  styleUrls: ['./custom-wrapper.component.scss'],
  standalone: false,
})
export class CustomFieldWrapperComponent extends FieldWrapper<FormlyFieldConfig> {
  constructor() {
    super();
  }
}
