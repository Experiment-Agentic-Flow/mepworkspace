import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import {
  WorkshopAssignment,
  Workshop,
} from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-work-package-workshops-cell',
  standalone: true,
  imports: [CommonModule, ModusWcIconComponent],
  template: `
    <div class="workshops-cell">
      @for (assignment of displayAssignments; track assignment.workshopSlug) {
        <span class="workshop-chip" [class.primary]="assignment.isPrimary">
          {{ getWorkshopName(assignment.workshopSlug) }}
          @if (assignment.isPrimary) {
            <modus-wc-icon name="star" decorative size="sm" class="notranslate" title="Primary"></modus-wc-icon>
          }
        </span>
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

      .workshops-cell {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
      }

      .workshop-chip {
        display: inline-flex;
        align-items: center;
        gap: 0.125rem;
        padding: 0.125rem 0.375rem;
        border-radius: 2px;
        font-size: 0.6875rem;
        font-weight: 500;
        background-color: var(--modus-wc-color-base-200, #f1f1f6);
        color: var(--modus-wc-color-base-content-secondary, #6a6e79);
        white-space: nowrap;

        &.primary {
          background-color: rgba(0, 99, 163, 0.1);
          color: var(--modus-wc-color-primary, #0063a3);
        }

        modus-wc-icon {
          font-size: 0.625rem;
        }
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
export class WorkPackageWorkshopsCellComponent {
  @Input() assignments: WorkshopAssignment[] = [];
  @Input() workshops: Workshop[] = [];

  readonly maxDisplay = 2;

  get displayAssignments(): WorkshopAssignment[] {
    // Sort by primary first, then take maxDisplay
    const sorted = [...this.assignments].sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0));
    return sorted.slice(0, this.maxDisplay);
  }

  get overflowCount(): number {
    return Math.max(0, this.assignments.length - this.maxDisplay);
  }

  getWorkshopName(slug: string): string {
    const workshop = this.workshops.find((w) => w.slug === slug);
    return workshop?.name || slug;
  }
}
