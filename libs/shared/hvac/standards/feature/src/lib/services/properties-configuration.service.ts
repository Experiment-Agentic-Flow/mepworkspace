import { Injectable } from '@angular/core';
import { MeasurementType, UnitConversionService } from './unit-conversion.service';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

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
    const newValue = input.value.substring(0, currentPosition) + modifiedText + input.value.substring(input.selectionEnd);

    let parsedValue = this.unitConversionService.convertToLocaleNumberFormat(this.unitConversionService.convertToInvariantNumber(newValue), measurementType);

    if (parsedValue) {
      input.value = parsedValue.toString();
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
