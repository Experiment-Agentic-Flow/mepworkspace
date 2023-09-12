import { Component } from '@angular/core';
import { FieldType, FieldTypeConfig } from '@ngx-formly/core';

@Component({
  selector: 'mep-dyanmic-custom-input',
  templateUrl: './number-input.component.html',
  styleUrls: ['./number-input.component.scss']
})
export class CustomNumberInputFieldTypeComponent extends FieldType<FieldTypeConfig> {
  get inputType() {
    return this.props.type || 'text';
  }

  numberFormat: string;

  ngOnInit() {
    //Example: accessing methods on the forms controls
    //this.form.controls[this.props.linkedField].valueChanges
    //'#,##0.##'

    if (this.props.format.length > 0){
      this.numberFormat = this.props.format;
    }
    else{
      const hash = "#"
      const decimalPlaces = this.props.decimalPoints > 0 ? "." + hash.repeat(this.props.decimalPoints) : "";
      const defaultValue = !!this.props.defaultValue ? this.props.defaultValue : "";
      const showCommas = !!this.props.showCommas ? this.props.defaultValue : "";
  
      this.numberFormat = 
    }
   

  }

  onInput(e){
    const inputElement = e.event.currentTarget;  

    //remove commas from value before determining its length
    const inputValue = inputElement.value.replaceAll(',',''); 

    if (inputValue.length > this.props.maxLength) {
      inputElement.value = inputElement.value.slice(0, this.props.maxLength);  
    }  
  }
}
