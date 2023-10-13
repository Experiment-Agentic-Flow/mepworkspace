import { Injectable } from '@angular/core';
import { MeasurementType, UnitConversionService } from './unit-conversion.service';

@Injectable({
  providedIn: 'root'
})
export class PropertiesConfigurationService {


  constructor(private readonly unitConversionService: UnitConversionService) { }

  public pasteEvent(event, measurementType: MeasurementType, validValuesRegExp: RegExp) {
    event.event.originalEvent.preventDefault();
    let modifiedText = event.event.originalEvent.clipboardData.getData('text').toString().replace(validValuesRegExp, '')

    const input = event.event.originalEvent.target as HTMLInputElement;
    const currentPosition = input.selectionStart;
    const currentValue = input.value;
    const newValue = this.unitConversionService.convertToLocaleNumberFormat(currentValue.substring(0, currentPosition) + modifiedText + currentValue.substring(input.selectionEnd),
      measurementType);

    if (newValue) {
      input.value = newValue.toString();
    } else {
      //set default value
      input.value = '0';
    }

    // Move the cursor to the end of the pasted text
    input.selectionStart = currentPosition + modifiedText.length;
    input.selectionEnd = currentPosition + modifiedText.length;
  }

  public keyDownValidator(event) {
    if (event.event.key === "-") {
      event.event.preventDefault();
    }
  }
}
