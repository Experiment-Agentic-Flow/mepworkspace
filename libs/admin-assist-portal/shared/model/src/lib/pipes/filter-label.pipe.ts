import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'filterLabel', standalone: false })
export class FilterLabelPipe implements PipeTransform {
  transform(id: string | null, options: { id: string; label: string }[]): string {
    if (!id || !options) return '';

    return options.find((opt) => opt.id === id)?.label ?? '';
  }
}
