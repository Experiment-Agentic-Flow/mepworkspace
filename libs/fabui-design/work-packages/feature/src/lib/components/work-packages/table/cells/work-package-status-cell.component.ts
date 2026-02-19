import {
  Component,
  Input,
  Output,
  EventEmitter,
  HostListener,
  ElementRef,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  WorkPackageStatus,
  STATUS_CONFIG,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

@Component({
  selector: 'fabui-work-package-status-cell',
  standalone: true,
  imports: [CommonModule, ModusWcIconComponent],
  template: `
    <div class="status-cell" [class.editing]="isEditing">
      <div
        class="status-badge"
        [style.--status-bg]="getStatusConfig(status).bgColor"
        [style.--status-color]="getStatusConfig(status).textColor"
      >
        <modus-wc-icon [name]="getStatusConfig(status).icon" decorative size="sm" class="notranslate"></modus-wc-icon>
        <span>{{ getStatusConfig(status).label }}</span>
        <modus-wc-icon name="expand_more" decorative size="sm" class="notranslate dropdown-icon"></modus-wc-icon>
      </div>

      @if (isEditing) {
        <div class="status-dropdown">
          @for (option of statusOptions; track option.value) {
            <div
              class="status-option"
              [class.selected]="option.value === status"
              (click)="onOptionClick(option.value); $event.stopPropagation()"
            >
              <div
                class="status-badge"
                [style.--status-bg]="option.bgColor"
                [style.--status-color]="option.textColor"
              >
                <modus-wc-icon [name]="option.icon" decorative size="sm" class="notranslate"></modus-wc-icon>
                <span>{{ option.label }}</span>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      @use 'trimbleThemes/theme.scss' as *;

      :host {
        display: block;
      }

      .status-cell {
        position: relative;
        cursor: pointer;
      }

      .status-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.25rem 0.5rem;
        border-radius: 4px;
        font-size: 0.75rem;
        font-weight: 500;
        background-color: var(--status-bg);
        color: var(--status-color);

        i {
          font-size: 0.875rem;

          &.dropdown-icon {
            margin-left: 0.125rem;
            opacity: 0.7;
          }
        }
      }

      .status-dropdown {
        position: absolute;
        top: 100%;
        left: 0;
        z-index: 1000;
        min-width: 160px;
        background-color: var(--modus-wc-color-base-100, #fff);
        border: 1px solid var(--modus-wc-color-base-300, #e0e1e9);
        border-radius: 4px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
        padding: 0.25rem;
        margin-top: 0.25rem;
      }

      .status-option {
        padding: 0.375rem 0.5rem;
        border-radius: 4px;
        cursor: pointer;

        &:hover {
          background-color: var(--modus-wc-color-base-200, #f1f1f6);
        }

        &.selected {
          background-color: var(--modus-wc-color-base-200, #f1f1f6);
        }

        .status-badge {
          .dropdown-icon {
            display: none;
          }
        }
      }
    `,
  ],
})
export class WorkPackageStatusCellComponent {
  private elementRef = inject(ElementRef);

  @Input() status!: WorkPackageStatus;
  @Input() isEditing = false;
  @Output() statusSelect = new EventEmitter<WorkPackageStatus>();

  statusOptions = Object.entries(STATUS_CONFIG).map(([value, config]) => ({
    value: value as WorkPackageStatus,
    label: config.label,
    icon: config.icon,
    bgColor: config.bgColor,
    textColor: config.textColor,
  }));

  getStatusConfig(status: WorkPackageStatus) {
    return STATUS_CONFIG[status] || STATUS_CONFIG['Draft'];
  }

  onOptionClick(status: WorkPackageStatus): void {
    this.statusSelect.emit(status);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.isEditing && !this.elementRef.nativeElement.contains(event.target)) {
      this.statusSelect.emit(this.status); // Close without change
    }
  }
}
