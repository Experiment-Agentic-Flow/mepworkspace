import { Component, computed, input, SecurityContext, Signal, ChangeDetectionStrategy } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'mep-no-data-placeholder',
  templateUrl: './mep-no-data-placeholder.component.html',
  styleUrls: ['./mep-no-data-placeholder.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class MepNoDataPlaceholderComponent {
  readonly title = input<string>('');
  readonly message = input<string>('');
  safeMessage: Signal<SafeHtml> = computed(() => this.sanitizeContent(this.message()));

  constructor(private sanitizer: DomSanitizer) {}

  sanitizeContent(content: string): SafeHtml {
    return this.sanitizer.sanitize(SecurityContext.HTML, content) || '';
  }
}
