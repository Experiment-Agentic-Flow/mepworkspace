import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'highlightText',
  standalone: true,
})
export class HighlightTextPipe implements PipeTransform {
  transform(text: string, search: string): string {
    if (!search) {
      return text;
    }

    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    
    return text.replace(
      new RegExp(escaped, 'gi'),
      match => `<b>${match}</b>`
    );
  }
}
