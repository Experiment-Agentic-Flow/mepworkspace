import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'availableFilters', standalone: false })
export class AvailableFiltersPipe implements PipeTransform {
  transform(allOptions: any[], allActiveFilters: any[], currentId: string): any[] {
    if (!allOptions) return [];
    if (!allActiveFilters) return allOptions;

    const takenIds = allActiveFilters.map((f) => f.id);

    return allOptions.filter((opt) => {
      return !takenIds.includes(opt.id) || opt.id === currentId;
    });
  }
}
