import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormlyFieldConfig, FormlyFormOptions } from '@ngx-formly/core';

@Component({
  selector: 'mep-dynamic-form',
  templateUrl: './mep-dynamic-form.component.html',
  styleUrls: ['./mep-dynamic-form.component.scss'],
})
export class MepDynamicFormComponent {
  @Input() form : FormGroup;
  @Input() fields: FormlyFieldConfig[];
  @Input() formModel;
  
  model: any = {};

  constructor() {}

  options: FormlyFormOptions = {
    formState: {
      customState: false,
    },
  };
}
