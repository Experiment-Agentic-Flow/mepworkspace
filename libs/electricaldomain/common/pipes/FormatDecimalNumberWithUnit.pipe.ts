import { Pipe, PipeTransform, LOCALE_ID, Inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';

/**
 * Formats numbers with units according to the LOCALE_ID, independent of Transloco language.
 * This pipe handles both period and comma as decimal separators in the input
 * and explicitly uses the Angular LOCALE_ID token for output formatting.
 */
@Pipe({
  name: 'formatDecimalNumberWithUnit',
  standalone: true
})
export class FormatDecimalNumberWithUnitPipe implements PipeTransform {
  private readonly decimalPipe: DecimalPipe;

  constructor(@Inject(LOCALE_ID) private locale: string) {
    this.decimalPipe = new DecimalPipe(this.locale);
  }

  transform(value: string | null | undefined): string {
    // Handle null/undefined/empty cases
    if (!value || value.trim() === '') {
      return value || '';
    }
    
    try {
        const matches = value.match(/^(-?\d[\d.,]*)(\s*.*)$/);
      
      if (!matches) {
        return value; // Return original if no number pattern found
      }
      
      const [_, numericPart, restOfString] = matches;
      
      const normalizedNumericPart = numericPart.replace(',', '.'); 
      const numValue = parseFloat(normalizedNumericPart);
      
      // Check if it's a valid number
      if (isNaN(numValue)) {
        return value; // Return original if not a valid number
      }
      
      // Explicitly format with the injected locale
      const formattedNumber = this.decimalPipe.transform(numValue) || numValue.toString();
      
      // Return the formatted number followed by the rest of the string
      return `${formattedNumber}${restOfString}`;
    } catch {
      // If any error occurs, return the original value
      return value;
    }
  }
}