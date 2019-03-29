import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'localeAwareFormatter'
})
export class LocaleAwareFormatterPipe implements PipeTransform {

  transform(value: any, args?: any): any {
    return null;
  }

}
