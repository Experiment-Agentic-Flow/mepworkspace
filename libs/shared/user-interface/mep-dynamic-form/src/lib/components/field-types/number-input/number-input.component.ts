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
    this.defaultValue = !!this.props.defaultValue ? this.props.defaultValue : 0;
    this.numberFormat = this.props.numberFormat;
  }

  onInput(e) {
    const inputValue = e.event.currentTarget.value;
    const maxLength = this.props.maxLength;

    //Change string back to a number regardless of the locale
    const thousandsSeparator = this.getNumberGroupSeparator(navigator.language);

    const decimalSeparator = this.getDecimalSeparator(navigator.language);
    const hasSeparators = inputValue.includes(thousandsSeparator);
    
    //remove thousand separator for current locale and swap current locale decimal to a point before determining its length
    const numberWithoutSeparators = inputValue.replaceAll(thousandsSeparator,'').replaceAll(decimalSeparator,".");

    if (numberWithoutSeparators.length > maxLength) {
      const charactersToRemove = numberWithoutSeparators.length - maxLength;
     
      let newValue = numberWithoutSeparators.slice(charactersToRemove);

      //Only reformat if had separators in original number string
      if (hasSeparators){
        //convert to a number
        const stringAsNumber = Number(newValue);

        //Convert back to a string representation of the number for that locale
        e.event.currentTarget.value = stringAsNumber.toLocaleString(navigator.language);
      }
      else{
        e.event.currentTarget.value = newValue;
      }
    }
  }

  private getDecimalSeparator(locale) {
    const numberWithDecimalSeparator = 1.1;
    const numberFormatter = new Intl.NumberFormat(locale) as any;
    return numberFormatter.formatToParts(numberWithDecimalSeparator)
      .find(part => part.type === 'decimal')
      .value;
  }

  private getNumberGroupSeparator(locale) {
    const numberWithDecimalSeparator = 1000.1;
    const numberFormatter = new Intl.NumberFormat(locale) as any;
    return numberFormatter.formatToParts(numberWithDecimalSeparator)
      .find(part => part.type === 'group')
      .value;
  }
}
