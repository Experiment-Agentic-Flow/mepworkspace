import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'drawingFullName',
  standalone: true,
  pure: false,
})
export class DrawingFullNamePipe implements PipeTransform {
  transform(numberText: string, name: string): string {
    if (!numberText && !name) {
      return '';
    }
    
    if (numberText && name) {
      return `${numberText} - ${name}`;
    } else {
      return name;
    }
  }
}
