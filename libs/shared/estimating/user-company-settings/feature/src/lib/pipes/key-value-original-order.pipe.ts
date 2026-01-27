import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'keyvalueOriginalOrder', pure: false,
    standalone: false
})
export class KeyValueOriginalOrderPipe implements PipeTransform {
  transform(value) {
    return Object.keys(value).map((key) => ({ key, value: value[key] }));
  }
}
