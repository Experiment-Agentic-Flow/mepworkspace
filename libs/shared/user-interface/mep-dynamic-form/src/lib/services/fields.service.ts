import { FormlyFieldConfig } from "@ngx-formly/core";
import { Injectable } from "@angular/core";

 //See the Readme file for more details on how the following json object is configured
  //This will be provided by an input or service in later stories
const fields: FormlyFieldConfig[] = [
    {
      fieldGroupClassName: 'field-group',
      fieldGroup: [
        {
          key: 'w1',
          type: 'customNumberInput', //custom input type uses the custom wrapper, this is configured in the SharedUserInterfaceMepDynamicFormModule
          defaultValue: 10,
          props: {
            required: true,
            id: 'w1',
            label: 'W1',
            numberFormat: '#,###.##',
            maxIntegerDigits: 5,            
          } ,
        },
        {
          key: 'h1',
          type: 'customNumberInput',   
          defaultValue: 20,       
          props: {
            required: true,
            id: 'h1',
            label: 'H1',
            maxIntegerDigits: 4,        
            numberFormat: '#,###.##',
          },
        },
      ],
    },
  ];

@Injectable()
export class FieldsService {
    getFields(): FormlyFieldConfig[] {
        return fields;
    }
}
