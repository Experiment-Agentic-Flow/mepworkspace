import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'sliceAfterLastPeriod',
  standalone: true
})
export class SliceAfterLastPeriodPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) {
      return value;
    }
    const index = value.lastIndexOf('.');
    return index !== -1 ? value.substring(0, index) : value;
  }
}