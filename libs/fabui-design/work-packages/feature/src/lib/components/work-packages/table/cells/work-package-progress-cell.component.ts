import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'fabui-work-package-progress-cell',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="progress-cell">
      <div class="progress-bar">
        <div
          class="progress-fill"
          [style.width.%]="percentage"
          [class.complete]="percentage === 100"
        ></div>
      </div>
      <span class="progress-text">{{ completedItems }}/{{ totalItems }}</span>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .progress-cell {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .progress-bar {
        flex: 1;
        height: 6px;
        background-color: var(--modus-wc-color-base-300, #e0e1e9);
        border-radius: 3px;
        overflow: hidden;
      }

      .progress-fill {
        height: 100%;
        background-color: var(--modus-wc-color-primary, #0063a3);
        border-radius: 3px;
        transition: width 0.3s ease;

        &.complete {
          background-color: var(--modus-wc-color-success, #1e8a44);
        }
      }

      .progress-text {
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--modus-wc-color-base-content-secondary, #6a6e79);
        min-width: 40px;
        text-align: right;
      }
    `,
  ],
})
export class WorkPackageProgressCellComponent {
  @Input() completedItems = 0;
  @Input() totalItems = 0;

  get percentage(): number {
    if (this.totalItems === 0) return 0;
    return Math.round((this.completedItems / this.totalItems) * 100);
  }
}
