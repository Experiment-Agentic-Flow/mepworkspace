import {
  Component,
  Input,
  Output,
  EventEmitter,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButton } from '@hcworkspace/fabui-design/ui-components';
import { WorkPackage } from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-release-to-shop-modal',
  standalone: true,
  imports: [CommonModule, ModusWcButton],
  template: `
    <div class="modal-overlay" (click)="onOverlayClick($event)">
      <div class="modal-container">
        <div class="modal-header">
          <h2>Release to Shop</h2>
          <modus-wc-button
            variant="borderless"
            size="sm"
            shape="square"
            aria-label="Close modal"
            (buttonClick)="onCancel()"
          >
            <i class="modus-icons notranslate" aria-hidden="true" slot="icon-only">close</i>
          </modus-wc-button>
        </div>

        <div class="modal-content">
          <div class="summary-section">
            <div class="summary-item success">
              <i class="modus-icons notranslate" aria-hidden="true">check_circle</i>
              <div class="summary-text">
                <span class="count">{{ eligibleCount() }}</span>
                <span class="label">packages will be released</span>
              </div>
            </div>

            @if (skippedCount() > 0) {
              <div class="summary-item warning">
                <i class="modus-icons notranslate" aria-hidden="true">info</i>
                <div class="summary-text">
                  <span class="count">{{ skippedCount() }}</span>
                  <span class="label">packages will be skipped (not in Draft status)</span>
                </div>
              </div>
            }
          </div>

          @if (eligiblePackages().length > 0) {
            <div class="packages-list">
              <h4>Packages to be released:</h4>
              <ul>
                @for (pkg of eligiblePackages(); track pkg.id) {
                  <li>{{ pkg.name }}</li>
                }
              </ul>
            </div>
          }

          @if (skippedPackages().length > 0) {
            <div class="packages-list skipped">
              <h4>Packages to be skipped:</h4>
              <ul>
                @for (pkg of skippedPackages(); track pkg.id) {
                  <li>
                    <span>{{ pkg.name }}</span>
                    <span class="status-label">({{ pkg.status }})</span>
                  </li>
                }
              </ul>
            </div>
          }
        </div>

        <div class="modal-footer">
          <modus-wc-button
            variant="outlined"
            (buttonClick)="onCancel()"
          >
            Cancel
          </modus-wc-button>
          <modus-wc-button
            variant="filled"
            color="primary"
            [disabled]="eligibleCount() === 0"
            (buttonClick)="onConfirm()"
          >
            Release {{ eligibleCount() }} Packages
          </modus-wc-button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      @use 'trimbleThemes/theme.scss' as *;

      :host {
        display: block;
      }

      .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
      }

      .modal-container {
        background-color: var(--modus-wc-color-base-100, #fff);
        border-radius: 8px;
        box-shadow: 0 4px 24px rgba(0, 0, 0, 0.2);
        width: 100%;
        max-width: 480px;
        max-height: 80vh;
        display: flex;
        flex-direction: column;
      }

      .modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem 1.5rem;
        border-bottom: 1px solid var(--modus-wc-color-base-300, #e0e1e9);

        h2 {
          margin: 0;
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--modus-wc-color-base-content, #252a2e);
        }
      }

      .modal-content {
        flex: 1;
        overflow-y: auto;
        padding: 1.5rem;
      }

      .summary-section {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        margin-bottom: 1.5rem;
      }

      .summary-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem 1rem;
        border-radius: 6px;

        &.success {
          background-color: rgba(30, 138, 68, 0.1);

          i {
            color: var(--modus-wc-color-success, #1e8a44);
          }
        }

        &.warning {
          background-color: rgba(255, 191, 0, 0.1);

          i {
            color: var(--modus-wc-color-warning, #fbad26);
          }
        }

        i {
          font-size: 1.5rem;
        }
      }

      .summary-text {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
      }

      .count {
        font-size: 1.125rem;
        font-weight: 600;
        color: var(--modus-wc-color-base-content, #252a2e);
      }

      .label {
        font-size: 0.875rem;
        color: var(--modus-wc-color-base-content-secondary, #6a6e79);
      }

      .packages-list {
        h4 {
          margin: 0 0 0.5rem;
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--modus-wc-color-base-content, #252a2e);
        }

        ul {
          margin: 0;
          padding-left: 1.25rem;
          max-height: 150px;
          overflow-y: auto;
        }

        li {
          padding: 0.25rem 0;
          font-size: 0.875rem;
          color: var(--modus-wc-color-base-content, #252a2e);
        }

        &.skipped {
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid var(--modus-wc-color-base-300, #e0e1e9);

          li {
            color: var(--modus-wc-color-base-content-secondary, #6a6e79);
          }
        }
      }

      .status-label {
        font-size: 0.75rem;
        opacity: 0.8;
        margin-left: 0.25rem;
      }

      .modal-footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 0.75rem;
        padding: 1rem 1.5rem;
        border-top: 1px solid var(--modus-wc-color-base-300, #e0e1e9);
      }
    `,
  ],
})
export class ReleaseToShopModalComponent {
  @Input() workPackages: WorkPackage[] = [];

  @Output() confirm = new EventEmitter<string[]>();
  @Output() cancel = new EventEmitter<void>();

  eligiblePackages = computed(() => this.workPackages.filter((p) => p.status === 'Draft'));

  skippedPackages = computed(() => this.workPackages.filter((p) => p.status !== 'Draft'));

  eligibleCount = computed(() => this.eligiblePackages().length);

  skippedCount = computed(() => this.skippedPackages().length);

  onConfirm(): void {
    const ids = this.eligiblePackages().map((p) => p.id);
    this.confirm.emit(ids);
  }

  onCancel(): void {
    this.cancel.emit();
  }

  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.cancel.emit();
    }
  }
}
