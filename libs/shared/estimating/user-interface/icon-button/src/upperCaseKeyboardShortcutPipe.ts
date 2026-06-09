import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'upperCaseKeyboardShortcut' })
export class UpperCaseKeyboardShortcutPipe implements PipeTransform {
  transform(combo) {
    return combo
      .split('+')
      .map((part) => {
        const lowerCasePart = part.trim().toLowerCase();
        if (lowerCasePart === 'ctrl') {
          return 'Control';
        }
        return part.charAt(0).toUpperCase() + part.slice(1);
      })
      .join('+');
  }
}
