import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

export interface QuickFilter {
  id: string;
  label: string;
  icon?: string;
}

/**
 * Quick Filters Component
 * Displays quick filter buttons for common filter combinations
 */
@Component({
  selector: 'fabui-quick-filters',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent],
  template: `
    @if (filters().length > 0) {
      <div class="quick-filters">
        @for (filter of filters(); track filter.id) {
          <modus-wc-button
            variant="outlined"
            color="tertiary"
            size="sm"
            [ariaLabel]="filter.label"
            (buttonClick)="onQuickFilterClick(filter.id)">
            @if (filter.icon) {
              <modus-wc-icon [name]="filter.icon" decorative size="sm"></modus-wc-icon>
            }
            {{ filter.label }}
          </modus-wc-button>
        }
      </div>
    }
  `,
  styles: [`
    .quick-filters {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      background-color: var(--modus-wc-color-base-100, #fff);
      border-bottom: 1px solid var(--modus-wc-color-base-300, #b7b9c3);
    }
    
    modus-wc-button {
      ::ng-deep button {
        white-space: nowrap;
      }
    }
  `]
})
export class QuickFiltersComponent {
  readonly filters = input<QuickFilter[]>([]);
  readonly quickFilterClicked = output<string>();
  
  onQuickFilterClick(filterId: string): void {
    this.quickFilterClicked.emit(filterId);
  }
}
