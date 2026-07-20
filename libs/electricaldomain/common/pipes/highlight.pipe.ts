import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import DOMPurify from 'dompurify';

@Pipe({ name: 'highlight', standalone: true })
export class HighlightPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}

  transform(text: string, search: string): SafeHtml {
    if (!search) return text;
    const words = search
      .split(/\s+/)
      .filter((w) => w)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!words.length) return text;
    const re = new RegExp(`(${words.join('|')})`, 'gi');
    const result = text.replace(re, '<span class="highlight">$1</span>');
    const safeHtml = DOMPurify.sanitize(result);

    return this.sanitizer.bypassSecurityTrustHtml(safeHtml);
  }
}
