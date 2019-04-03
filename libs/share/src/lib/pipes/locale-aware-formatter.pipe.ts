import { Pipe, PipeTransform } from '@angular/core';
import { LocaleService } from './locale.service';


/*
* Usage
*
* {{ 'some text {0:$} more text {1:$}' | localeAwareFormatter:10.23:20 }}
* Outputs (en-GB/GBP): some text £10.23 more text £20.00
*
* Escaping Format Expressions
*
* {{ 'some text \\{0:$}' | localeAwareFormatter:10 }}
* Outputs (en-GB/GBP): some text {0:$}
*
* Currency Formatting
*
* {0:$}   format arg one as currency in the locale and currency specified by the LocaleService.
* {:$}    replaced with the symbol for the currency specified by the LocaleService
* \{0:$}  escaped format expression.
*
*/
@Pipe({
  name: 'localeAwareFormatter'
})
export class LocaleAwareFormatterPipe implements PipeTransform {
  constructor(private localeService: LocaleService) { }

  transform(value: string, ...args: any[]): string {
    // Replace all format expressions with formatted values. NB the regex also matches the preceding char (if there is one)
    // in order to check if the expression is escaped.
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
