import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'splitCamelCase',
  standalone: true,
})
export class SplitCamelCasePipe implements PipeTransform {
  transform(value: string): string {
    return value
      ? value
          .replace(/([a-z0-9])([A-Z])/g, '$1 $2') // Space between lowercase/digit and uppercase
          .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2') // Space between uppercase sequences and next word
          .replace(/([a-zA-Z])([&@#$%^*!+])([a-zA-Z])/g, '$1 $2 $3') // Space around symbols between letters
      : value;
  }
}
