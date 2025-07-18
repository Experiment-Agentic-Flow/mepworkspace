import { Pipe, PipeTransform } from '@angular/core';
import { DecimalPipe } from '@angular/common';

/**
 * Pipe that formats numbers with units
 * Takes a string input like "1.5 mm²" and formats only the numeric portion
 * with proper locale-specific decimal and thousand separators
 * while preserving the unit part.
 */
@Pipe({
  name: 'formatDecimalNumberWithUnit',
  standalone: true
})
export class FormatDecimalNumberWithUnitPipe implements PipeTransform {
  private readonly decimalPipe = new DecimalPipe(navigator.language || 'en-US');

  transform(value: string | null | undefined): string {
    // Handle null/undefined/empty cases
    if (!value || value.trim() === '') {
      return value || '';
    }
    
    try {
      // Regular expression to extract number at the beginning of the string
      const matches = value.match(/^(\d+\.?\d*)(.*)$/);
      
      if (!matches) {
        return value; // Return original if no number pattern found
      }
      
      const [_, numericPart, restOfString] = matches;
      const numValue = parseFloat(numericPart);
      
      // Check if it's a valid number
      if (isNaN(numValue)) {
        return value; // Return original if not a valid number
      }
      
      // Use Angular's DecimalPipe to format the number according to current locale
      const formattedNumber = this.decimalPipe.transform(numValue) || numValue.toString();
      
      // Return the formatted number followed by the rest of the string
      return `${formattedNumber}${restOfString}`;
    } catch {
      // If any error occurs, return the original value
      return value;
    }
  }
}
