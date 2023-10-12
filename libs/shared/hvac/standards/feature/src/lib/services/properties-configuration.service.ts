import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PropertiesConfigurationService {
  public pasteEvent(event) {
    event.event.originalEvent.preventDefault();
    let modifiedText = event.event.originalEvent.clipboardData.getData('text').toString().replace(/[^0-9]/g, '')

    const input = event.event.originalEvent.target as HTMLInputElement;
    const currentPosition = input.selectionStart;
    const currentValue = input.value;
    const newValue = currentValue.substring(0, currentPosition) + modifiedText + currentValue.substring(input.selectionEnd);

    if (newValue) {
      input.value = newValue;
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
