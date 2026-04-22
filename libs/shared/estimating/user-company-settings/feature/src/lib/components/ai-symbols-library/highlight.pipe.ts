import { inject, Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({ name: 'highlight', standalone: true })
export class HighlightPipe implements PipeTransform {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly markStyle = 'background-color:#fff176;padding:0 1px;border-radius:2px;color:inherit;';

  transform(text: string, search: string): SafeHtml {
    const searchTerm = search?.trim() ?? '';
    if (!searchTerm) return this.escapeHtml(text);

    const lowerText = text.toLowerCase();
    const lowerSearch = searchTerm.toLowerCase();
    let result = '';
    let lastIndex = 0;
    let index = lowerText.indexOf(lowerSearch);

    while (index !== -1) {
      result += this.escapeHtml(text.slice(lastIndex, index));
      result += `<mark style="${this.markStyle}">${this.escapeHtml(text.slice(index, index + searchTerm.length))}</mark>`;
      lastIndex = index + searchTerm.length;
      index = lowerText.indexOf(lowerSearch, lastIndex);
    }

    result += this.escapeHtml(text.slice(lastIndex));
    // All text content is HTML escaped before insertion — bypassSecurityTrustHtml is safe here, used to make sure there are no spaces added around the <mark> elements by Angular's default sanitization.
    return this.sanitizer.bypassSecurityTrustHtml(result);
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
