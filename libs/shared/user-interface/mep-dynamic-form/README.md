# shared-user-interface-mep-dynamic-form

This library was generated with [Nx](https://nx.dev).

## Running unit tests

Run `nx test shared-user-interface-mep-dynamic-form` to execute the unit tests.


# FormlyFieldConfig
This section describes how to configure the json object that will be used to describe the form
Note: There is a fully working POC at https://bitbucket.trimble.tools/projects/MEPPOC/repos/dynamic-forms/browse
Each object in the fields config array is a group of controls
https://formly.dev/docs/api/core#formlyfieldconfig
  
  fields: FormlyFieldConfig[] = [
    jsonSchema would need to declare a group in order to be able to resolve into a formly fieldGroup object.
    We would need a formlyFieldGroup resolver that makes use of helper functions to create a group, allowing us to split the repsonsibilities into smaller chunks.
    
    {
      // CSS class that will be applied to the field group container component. This gives us alot of control on the default layout of a group
      fieldGroupClassName: 'field-group',

      // Group level validators i.e. a validator that would apply across multiple fields in the group
      // jsonScehma would specify key and options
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
      fieldGroup: [
        {
          key: 'w1',
          type: 'customInput',
          // Props declared here are available to custom field types and field wrappers
          props: {
            label: 'W1',
            isRequired: true,
            maxLength: 3,
            size: 'small',
          },
          // Field level validators
          validators: {
            validation: [
              // jsonSchema would specify the valdator key and any associated options
              this.validationResolver.getValidator('inputRequired'),
            ],
          },
        },
        {
          key: 'h1',
          type: 'customInput',
          props: {
            label: 'H1',
            required: true,
          },
        },
      ],
    },
    {
      fieldGroupClassName: 'field-group',
      fieldGroup: [
        // Field configuration. Here we would again use a formlyField resolver that based on the key and the type would generate a specific field config
        {
          key: 'l1',
          type: 'customInput',
          props: {
            type: 'number',
            label: 'L1',
          },
        },
        {
          key: 'l2',
          type: 'customInput',
          props: {
            label: 'L2',
          },
        },
        {
          key: 'a1',
          type: 'customInput',
          props: {
            label: 'A1',
          },
        },
      ],
    },
    {
      fieldGroupClassName: 'field-group',
      fieldGroup: [
        {
          key: 'thOne',
          type: 'customInput',
          props: {
            label: 'TH',
          },
        },
        {
          key: 'thTwo',
          type: 'customInput',
          props: {
            label: 'TH2',
          },
        },
        {
          key: 'oOne',
          type: 'customInput',
          props: {
            label: 'O1',
          },
        },
      ],
    },
    {
      fieldGroupClassName: 'field-group',
      fieldGroup: [
        {
          //wrappers: [CustomFieldWrapper],
          //className: '',
          key: 'tcOne',
          type: 'customInput',
          props: {
            label: 'TC1',
          },
        },
        {
          key: 'tcTwo',
          type: 'customInput',
          props: {
            label: 'TC2',
          },
        },
        {
          key: 'cOne',
          type: 'customInput',
          props: {
            label: 'C1',
          },
        },
        {
          key: 'cTwo',
          type: 'customInput',
          props: {
            label: 'C2',
          },
        },
      ],
    },
    {
      fieldGroupClassName: 'field-group',
      fieldGroup: [
        {
          key: 'mOne',
          type: 'customInput',
          props: {
            label: 'M1',
          },
        },
        {
          key: 'mTwo',
          type: 'customInput',
          props: {
            label: 'M2',
          },
        },
      ],
    },
  ];

# Examples
Example: accessing methods on the forms controls provided in the props object
    this.form.controls[this.props.linkedField].valueChanges