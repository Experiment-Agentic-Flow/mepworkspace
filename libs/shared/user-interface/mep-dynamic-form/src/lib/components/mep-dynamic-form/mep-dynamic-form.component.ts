import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormlyFieldConfig, FormlyFormOptions } from '@ngx-formly/core';
import { CustomNumberInput } from '../../models/custom-number-input';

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
            defaultValue: 10,
            maxIntegerDigits: 5,
            numberFormat: {
              type: "fixedPoint",
              precision: 2
            }
          } as CustomNumberInput,
        },
        {
          key: 'h1',
          type: 'customNumberInput',
          props: {
            id: 'h1',
            label: 'H1',
            defaultValue: 20,
            maxIntegerDigits: 5,
            numberFormat: {
              type: "fixedPoint",
              precision: 2 //Will always show 2 decimal places
            }
          } as CustomNumberInput,
        },
      ],
    },
    {
      fieldGroupClassName: 'field-group',
      fieldGroup: [
        {
          key: 'w2',
          type: 'customNumberInput',
          props: {
            id: 'w2',
            label: 'W2',
            defaultValue: 30,
            maxIntegerDigits: 5,
            numberFormat: {
              type: "fixedPoint",
              precision: 2
            }
          } as CustomNumberInput,
        },
        {
          key: 'h2',
          type: 'customNumberInput',
          props: {
            id: 'h2',
            label: 'H2',
            defaultValue: 40,
            maxIntegerDigits: 5,
            numberFormat: {
              type: "fixedPoint",
              precision: 2
            }
          } as CustomNumberInput,
        },
      ],
    },
    {
      fieldGroupClassName: 'field-group',
      fieldGroup: [
        {
          key: 'l1',
          type: 'customNumberInput',
          props: {
            id: 'l1',
            label: 'L1',
            defaultValue: 50,
            maxIntegerDigits: 5,
            numberFormat: {
              type: "fixedPoint",
              precision: 2
            }
          } as CustomNumberInput,
        },
        {
          key: 'l2',
          type: 'customNumberInput',
          props: {
            id: 'l2',
            label: 'L2',
            defaultValue: 60,
            maxIntegerDigits: 5,
            numberFormat: {
              type: "fixedPoint",
              precision: 2
            }
          } as CustomNumberInput,
        },
      ],
    },
    {
      fieldGroupClassName: 'field-group',
      fieldGroup: [
        {
          key: 'a2',
          type: 'customNumberInput',
          props: {
            id: 'a2',
            label: 'A2',
            defaultValue: 70,
            maxIntegerDigits: 5,
            numberFormat: {
              type: "fixedPoint",
              precision: 2
            }
          } as CustomNumberInput,
        },
        {
          key: 'r',
          type: 'customNumberInput',
          props: {
            id: 'r',
            label: 'R',
            defaultValue: 80,
            maxIntegerDigits: 5,
            numberFormat: {
              type: "fixedPoint",
              precision: 2
            }
          } as CustomNumberInput,
        },
      ],
    },
  ];
}
