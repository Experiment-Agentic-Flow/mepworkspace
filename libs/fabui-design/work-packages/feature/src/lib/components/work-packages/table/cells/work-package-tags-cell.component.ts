import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'fabui-work-package-tags-cell',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="tags-cell">
      @for (tag of displayTags; track tag) {
        <span class="tag-chip">{{ tag }}</span>
      }
      @if (overflowCount > 0) {
        <span class="overflow-chip">+{{ overflowCount }}</span>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .tags-cell {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
      }

      .tag-chip {
        display: inline-flex;
        align-items: center;
        padding: 0.125rem 0.375rem;
        border-radius: 2px;
        font-size: 0.6875rem;
        font-weight: 500;
        background-color: var(--modus-wc-color-base-200, #f1f1f6);
        color: var(--modus-wc-color-base-content-secondary, #6a6e79);
        white-space: nowrap;
      }

      .overflow-chip {
        display: inline-flex;
        align-items: center;
        padding: 0.125rem 0.375rem;
        border-radius: 2px;
        font-size: 0.6875rem;
        font-weight: 500;
        background-color: var(--modus-wc-color-base-300, #e0e1e9);
        color: var(--modus-wc-color-base-content-secondary, #6a6e79);
      }
    `,
  ],
})
export class WorkPackageTagsCellComponent {
  @Input() tags: string[] = [];

  readonly maxDisplay = 2;

  get displayTags(): string[] {
    return this.tags.slice(0, this.maxDisplay);
  }

  get overflowCount(): number {
    return Math.max(0, this.tags.length - this.maxDisplay);
  }
}
