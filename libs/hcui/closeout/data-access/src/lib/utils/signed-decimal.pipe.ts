import { Pipe, PipeTransform } from '@angular/core';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';

@Pipe({
  name: 'signedDecimal',
  standalone: false,
})
export class SignedDecimalPipe implements PipeTransform {
  constructor(private translocoLocaleService: TranslocoLocaleService) {}

  transform(value: string): string {
    return value[0] === '+' && value !== '+0.000'
      ? '+' +
          this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
            minimumFractionDigits: 3,
            maximumFractionDigits: 3,
          })
      : this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
          minimumFractionDigits: 3,
          maximumFractionDigits: 3,
        });
  }
}
