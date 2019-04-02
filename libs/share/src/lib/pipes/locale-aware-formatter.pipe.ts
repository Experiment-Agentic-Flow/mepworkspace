import { Pipe, PipeTransform } from '@angular/core';
import { LocaleService } from './locale.service';

@Pipe({
  name: 'localeAwareFormatter'
})
export class LocaleAwareFormatterPipe implements PipeTransform {
  constructor(private localeService: LocaleService) { }

  transform(value: string, ...args: any[]): string {
    return value.replace(/(^|.)\{[^}]+\}/g, (substring) => {
      // Escaped expression
      if(substring.startsWith('\\')) { return substring.substr(1); }

      return substring.startsWith('{')
        ? this.formatValue(substring, args)
        : substring[0] + this.formatValue(substring.substr(1), args);
    });
  }

  private formatValue(valueExp: string, args: any[]): string {
    const [argName, format] = valueExp.substr(1, valueExp.length - 2).split(':');

    if(format === '$') { return this.formatCurrency(argName, args); }

    return valueExp;
  }

  private formatCurrency(argName: string, args: any[]): string {
    const formatter = new Intl.NumberFormat(this.localeService.getCountryCode(), { style: 'currency', currency: this.localeService.getCurrencyCode() });

    if(argName === '') {
      return formatter.formatToParts(0).find(p => p.type === 'currency').value;
    }

    if(args[argName] === undefined) { throw new Error(`No argument named ${argName} was found (${args}).`); }

    return formatter.format(args[argName]);
  }
}
