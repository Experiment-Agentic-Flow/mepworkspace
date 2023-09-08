import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormlyFieldConfig, FormlyFormOptions } from '@ngx-formly/core';

@Component({
  selector: 'mep-dynamic-form',
  templateUrl: './mep-dynamic-form.component.html',
  styleUrls: ['./mep-dynamic-form.component.scss'],
})
export class MepDynamicFormComponent{
  @Input() takeoffForm : FormGroup;
  /*
  @Input() formModel;
  @Input() fields;
  @Input() options;
  */

  constructor() {
    let what = 1;
  }

  formModel = {};
  options: FormlyFormOptions = {
    formState: {
      customState: false,
    },
  };

  // Each entry in the fields config is a group of controls
  // https://formly.dev/docs/api/core#formlyfieldconfig
  fields: FormlyFieldConfig[] = [
    // jsonSchema would need to declare a group in order to be able to resolve into a formly fieldGroup object.
    // We would need a formlyFieldGroup resolver that makes use of helper functions to create a group, allowing us to split the repsonsibilities into smaller chunks.
    {
      // CSS class that will be applied to the field group container component. This gives us alot of control on the default layout of a group
      fieldGroupClassName: 'field-group',
      // Group level validators i.e. a validator that would apply across multiple fields in the group
      // jsonScehma would specify key and options
      /*
      validators: {
        validation: [
          // Use validation resolver to get the actual validator function using a key and passing any options that relate to the validator
          // jsonSchema would specify the valdator key and any associated options
          this.validationResolver.getValidator(
            'inputMatch',
            { errorPath: 'w1', match: { fieldA: 'w1', fieldB: 'h1' } },
          ),
        ],
      },
      */
      fieldGroup: [
        {
          key: 'w1',
          type: 'customInput',
          // Props declared here are available to custom field types and field wrappers
          props: {
            id: 'w1',
            label: 'W1',
            isRequired: true,
            maxLength: 8,
            size: 'small',
          },
          // Field level validators
          /*
          validators: {
            validation: [
              // jsonSchema would specify the valdator key and any associated options
              this.validationResolver.getValidator('inputRequired'),
            ],
          },
          */
        },
        {
          key: 'h1',
          type: 'customInput',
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
