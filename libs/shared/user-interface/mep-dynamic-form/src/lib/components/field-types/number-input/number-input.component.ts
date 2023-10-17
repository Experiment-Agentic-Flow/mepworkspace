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
    if (e.component._formattedValue == '0' && e.component._lastKey == 'Backspace'){
      e.component.reset();
    }
    const inputValue = e.event.currentTarget.value;
    const maxIntegerDigits = this.props.maxIntegerDigits > 0 ? this.props.maxIntegerDigits : 0;

    //Change string back to a number regardless of the locale
    const thousandsSeparator = this.getNumberGroupSeparator(navigator.language);

    const decimalSeparator = this.getDecimalSeparator(navigator.language);
    const hasSeparators = inputValue.includes(thousandsSeparator);
    
    //remove thousand separator for current locale and swap current locale decimal to a point before determining its length
    const numberWithoutSeparators = inputValue.replaceAll(thousandsSeparator,'');

    const wholeNumber = numberWithoutSeparators.split(decimalSeparator)[0];
    let newWholeNumberValue = wholeNumber;

    //If the number is too long, remove the extra digits
    if (maxIntegerDigits > 0 && wholeNumber.length > maxIntegerDigits){
      const charactersToRemove = wholeNumber.length - maxIntegerDigits;
      newWholeNumberValue = wholeNumber.slice(0, -charactersToRemove);
    }
   
    //Add the thousand separator back in if it was there originally
    newWholeNumberValue = hasSeparators ? new Intl.NumberFormat(navigator.language).format(newWholeNumberValue) : newWholeNumberValue;
   
    if (numberWithoutSeparators.includes(decimalSeparator)){
      const numberAfterTheDecimal = numberWithoutSeparators.split(decimalSeparator)[1];
      e.event.currentTarget.value = newWholeNumberValue + decimalSeparator + numberAfterTheDecimal;
    }
    else{
      e.event.currentTarget.value = newWholeNumberValue;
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
