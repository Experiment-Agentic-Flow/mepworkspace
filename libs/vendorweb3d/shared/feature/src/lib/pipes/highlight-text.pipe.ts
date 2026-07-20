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

    // extract words from search string
    const words = search
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

    if (!words.length) {
      return text;
    }

    // create a regex that matches any of the words, ignoring case
    const regex = new RegExp(`(${words.join('|')})`, 'gi');

    return text.replace(regex, (match) => `<b>${match}</b>`);
  }
}
