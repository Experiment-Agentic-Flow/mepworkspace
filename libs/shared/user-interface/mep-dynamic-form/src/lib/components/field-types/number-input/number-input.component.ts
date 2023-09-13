import { Component } from '@angular/core';
import { FieldType, FieldTypeConfig } from '@ngx-formly/core';

@Component({
  selector: 'mep-dynamic-number-input',
  templateUrl: './number-input.component.html',
  styleUrls: ['./number-input.component.scss']
})
export class CustomNumberInputFieldTypeComponent extends FieldType<FieldTypeConfig> {
  get inputType() {
    return this.props.type || 'text';
  }

  defaultValue = 0;
  numberFormat: any;

  ngOnInit() {
    //Example: accessing methods on the forms controls provided in the props object
    //this.form.controls[this.props.linkedField].valueChanges

    this.defaultValue = !!this.props.defaultValue ? this.props.defaultValue : 0;
    this.numberFormat = this.props.numberFormat;
  }

  onInput(e){
    const inputElement = e.event.currentTarget;  

    //remove commas from value before determining its length
    const inputValue = inputElement.value; 
    const valueWithoutCommas = inputValue?.split(",");
    const numberOfCommas = !!valueWithoutCommas ? valueWithoutCommas.length - 1 : 0;
    const maxLength = this.props.maxLength + numberOfCommas;
    
    if (inputValue.length > maxLength) {
      const charactersToRemove = inputValue.length - maxLength;

      let newValue = inputElement.value.slice(charactersToRemove); 

      //remove first character if its a comma
      if (newValue.indexOf(",") === 0){
        newValue = newValue.substring(1);
      }

      inputElement.value = newValue;
    }  
  }
}
