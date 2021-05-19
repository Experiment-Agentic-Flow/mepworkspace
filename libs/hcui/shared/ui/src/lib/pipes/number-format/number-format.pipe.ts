import { Pipe, PipeTransform } from '@angular/core';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Pipe({
  name: 'numberFormat',
})
export class NumberFormatPipe implements PipeTransform {
  constructor(private translocoLocaleService: TranslocoLocaleService) {}
  transform(value: number | string, minFractionDigits: number = 2, maxFractionDigits: number = 2): string {
    value = value || "";
    value = value.toString().replace(/,|’/g, '');
    return new Intl.NumberFormat(this.translocoLocaleService.getLocale(), {
      minimumFractionDigits: minFractionDigits,
      maximumFractionDigits: maxFractionDigits,
    }).format(Number(value));
  }
}
