import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormlyFieldConfig, FormlyFormOptions } from '@ngx-formly/core';

@Component({
  selector: 'mep-dynamic-form',
  templateUrl: './mep-dynamic-form.component.html',
  styleUrls: ['./mep-dynamic-form.component.scss'],
})
export class MepDynamicFormComponent{
  @Input() form : FormGroup;

  constructor() {
  }

  formModel = {};
  options: FormlyFormOptions = {
    formState: {
      customState: false,
    },
  };

  //See the Readme file for more details on how the following json object is configured
  //This will be provided by an input or service in later stories
  fields: FormlyFieldConfig[] = [
    {
      fieldGroupClassName: 'field-group',
      fieldGroup: [
        {
          key: 'w1',
          type: 'customNumberInput', //custom input type uses the custom wrapper, this is configured in the SharedUserInterfaceMepDynamicFormModule
          props: {
            id: 'w1',
            label: 'W1',
            isRequired: true,
            maxLength: 8,
            size: 'small',
          },
        },
        {
          key: 'h1',
          type: 'customNumberInput',
          props: {
            id: 'h1',
            label: 'H1',
            isRequired: true,
            maxLength: 8,
            size: 'small',
          },
        },
      ],
    },
  ];
}
