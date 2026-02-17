import {
  Component,
  Input,
  Output,
  EventEmitter,
  computed,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcIconComponent, ModusWcModalComponent } from '@hcworkspace/fabui-design/ui-components';
import { WorkPackage } from '@hcworkspace/fabui-design/work-packages/data-access';

const MODAL_ID = 'fabui-release-to-shop-modal';

@Component({
  selector: 'fabui-release-to-shop-modal',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcIconComponent, ModusWcModalComponent],
  template: `
    <modus-wc-modal
      [modalId]="modalId"
      backdrop="default"
      customClass="release-to-shop-modal"
      [showClose]="false"
      (close)="onModalClose()">
      <div slot="header" class="modal-header">
        <h2>Release to Shop</h2>
        <modus-wc-button
          variant="borderless"
          size="sm"
          shape="square"
          aria-label="Close modal"
          (buttonClick)="onCancel()">
          <modus-wc-icon name="close" decorative size="sm" class="notranslate" slot="icon-only"></modus-wc-icon>
        </modus-wc-button>
      </div>

      <div slot="content" class="modal-content">
        <div class="summary-section">
          <div class="summary-item success">
            <modus-wc-icon name="check_circle" decorative size="md"></modus-wc-icon>
            <div class="summary-text">
              <span class="count">{{ eligibleCount() }}</span>
              <span class="label">packages will be released</span>
            </div>
          </div>

          @if (skippedCount() > 0) {
            <div class="summary-item warning">
              <modus-wc-icon name="info" decorative size="md"></modus-wc-icon>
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

      <div slot="footer" class="modal-footer">
        <modus-wc-button variant="outlined" (buttonClick)="onCancel()">
          Cancel
        </modus-wc-button>
        <modus-wc-button
          variant="filled"
          color="primary"
          [disabled]="eligibleCount() === 0"
          (buttonClick)="onConfirm()">
          Release {{ eligibleCount() }} Packages
        </modus-wc-button>
      </div>
    </modus-wc-modal>
  `,
  styles: [
    `
      @use 'trimbleThemes/theme.scss' as *;

      :host {
        display: block;
      }

      .modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem 1.5rem;
        border-bottom: 1px solid var(--modus-wc-color-base-300, #e0e1e9);
        width: 100%;

        h2 {
          margin: 0;
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--modus-wc-color-base-content, #252a2e);
        }
      }

      .modal-content {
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

          ::ng-deep modus-wc-icon {
            color: var(--modus-wc-color-success, #1e8a44);
          }
        }

        &.warning {
          background-color: rgba(255, 191, 0, 0.1);

          ::ng-deep modus-wc-icon {
            color: var(--modus-wc-color-warning, #fbad26);
          }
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
        width: 100%;
      }

      :host ::ng-deep .modus-wc-modal-box.release-to-shop-modal {
        width: 100%;
        max-width: 480px;
        max-height: 80vh;
      }
    `,
  ],
})
export class ReleaseToShopModalComponent implements AfterViewInit {
  @Input() workPackages: WorkPackage[] = [];

  @Output() confirm = new EventEmitter<string[]>();
  @Output() cancel = new EventEmitter<void>();

  readonly modalId = MODAL_ID;

  eligiblePackages = computed(() => this.workPackages.filter((p) => p.status === 'Draft'));

  skippedPackages = computed(() => this.workPackages.filter((p) => p.status !== 'Draft'));

  eligibleCount = computed(() => this.eligiblePackages().length);

  skippedCount = computed(() => this.skippedPackages().length);

  ngAfterViewInit(): void {
    // Component is only rendered when parent shows it (@if showReleaseModal)
    // Defer to next tick so modus-wc-modal has rendered its inner dialog
    setTimeout(() => this.getDialogEl()?.showModal(), 0);
  }

  private getDialogEl(): HTMLDialogElement | null {
    return document.getElementById(this.modalId) as HTMLDialogElement | null;
  }

  onConfirm(): void {
    const ids = this.eligiblePackages().map((p) => p.id);
    this.getDialogEl()?.close();
    this.confirm.emit(ids);
  }

  onCancel(): void {
    this.getDialogEl()?.close();
    this.cancel.emit();
  }

  onModalClose(): void {
    // User closed via ESC or backdrop click
    this.cancel.emit();
  }
}
