import { FormlyFieldConfig } from "@ngx-formly/core";
import { Injectable } from "@angular/core";

 //See the Readme file for more details on how the following json object is configured
  //This will be provided by an input or service in later stories
const fields: FormlyFieldConfig[] = [
    {
      fieldGroupClassName: 'field-group',//field-group css provides flex display, not providing this will not provide flex display by defualt.
      fieldGroup: [
        {
          key: 'w1',
          type: 'customNumberInput', //custom input type uses the custom wrapper, this is configured in the SharedUserInterfaceMepDynamicFormModule
          defaultValue: 10,
          props: {
            required: true,
            id: 'w1',
            label: 'W1',
            min: 1,
            max: 10000,
            maxIntegerDigits: 5,
            numberFormat: '#,##0.##',
            width: "82px",
            height: "32px",
            inline: true, //inline - flag to show label and textbox in a row
          },
        },
        {
          key: 'h1',
          type: 'customNumberInput',
          defaultValue: 20,
          props: {
            required: true,
            id: 'h1',
            label: 'H1',
            min: 1,
            max: 10000,
            maxIntegerDigits: 5,
            numberFormat: '#,##0.##',
            width: "82px",
            height: "32px",
            inline: true
          },
        },
      ],
    },
    {
      fieldGroupClassName: 'field-group',
      fieldGroup: [
        {
          key: 'w2',
          type: 'customNumberInput',
          defaultValue: 30,
          props: {
            id: 'w2',
            label: 'W2',
            min: 1,
            max: 10000,
            required: true,
            maxIntegerDigits: 5,
            numberFormat: '#,##0.##',
            width: "82px",
            height: "32px",
            inline: true
          },
        },
        {
          key: 'h2',
          type: 'customNumberInput',
          defaultValue: 40,
          props: {
            id: 'h2',
            label: 'H2',
            min: 1,
            max: 10000,
            required: true,
            maxIntegerDigits: 5,
            numberFormat: '#,##0.##',
            width: "82px",
            height: "32px",
            inline: true
          },
        },
      ],
    },
    {
      fieldGroupClassName: 'field-group',
      fieldGroup: [
        {
          key: 'l1',
          type: 'customNumberInput',
          defaultValue: 50,
          props: {
            id: 'l1',
            label: 'L1',
            min: 0,
            max: 10000,
            required: true,
            maxIntegerDigits: 5,
            numberFormat: '#,##0.##',
            width: "82px",
            height: "32px",
            inline: true
          },
        },
        {
          key: 'l2',
          type: 'customNumberInput',
          defaultValue: 60,
          props: {
            id: 'l2',
            label: 'L2',
            min: 0,
            max: 10000,
            required: true,
            maxIntegerDigits: 5,
            numberFormat: '#,##0.##',
            width: "82px",
            height: "32px",
            inline: true
          },
        },
      ],
    },
    {
      fieldGroupClassName: 'field-group',
      fieldGroup: [
        {
          key: 'a2',
          type: 'customNumberInput',
          defaultValue: 70,
          props: {
            id: 'a2',
            label: 'A2',
            min: 1,
            max: 90,
            required: true,
            maxIntegerDigits: 5,
            numberFormat: '#,##0.##',
            width: "82px",
            height: "32px",
            inline: true
          },
        },
        {
          key: 'r',
          type: 'customNumberInput',
          defaultValue: 80,
          props: {
            id: 'r',
            label: 'R',
            required: true,
            min: 0,
            max: 10000,
            maxIntegerDigits: 5,
            numberFormat: '#,##0.##',
            width: "82px",
            height: "32px",
            inline: true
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
