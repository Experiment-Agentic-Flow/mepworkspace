import { Pipe, PipeTransform } from '@angular/core';
import { FormArray } from '@angular/forms';

@Pipe({ name: 'availableFilters', standalone: false })
export class AvailableFiltersPipe implements PipeTransform {
  transform(options: any[], activeFilters: FormArray<any>): any[] {
    if (!options || !activeFilters) return options;

    const selectedValues = activeFilters.controls
      .map(filter => {
        if (filter.get('id')?.value !== null && filter.get('id')?.value !== undefined) {
          return filter.get('id')?.value;
        }
        return null;
      })
      .filter(val => val !== null);

    return options.filter(option => !selectedValues.includes(option.id));
  }
}
