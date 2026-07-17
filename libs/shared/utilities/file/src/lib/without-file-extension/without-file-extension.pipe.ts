import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'withoutFileExtension',
  standalone: true,
})
export class WithoutFileExtensionPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) {
      return value;
    }
    const index = value.lastIndexOf('.');
    return index !== -1 ? value.substring(0, index) : value;
  }
}
