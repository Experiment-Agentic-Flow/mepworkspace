import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-badge-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'badgeCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <ng-container *transloco="let t; read: 'integratedDistributors.grid'">
        @if (cell.value !== null) {
          <modus-wc-badge
            [color]="cell.value ? 'success' : 'danger'"
            variant="outlined"
            [attr.custom-class]="cell.value ? 'mep-green-badge' : 'mep-red-badge'"
            class="mep-badge"
          >
            <modus-wc-icon [name]="cell.value ? 'check' : 'close'" size="xs" class="badge-icon"></modus-wc-icon>
            {{ cell.value ? t('cellTrue') : t('cellFalse') }}
          </modus-wc-badge>
        }
      </ng-container>
    </div>
  `,
  styles: [
    `
      .mep-badge {
        display: flex;
        justify-content: center;
      }

      .badge-icon {
        padding-right: 5px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class BadgeCellTemplateComponent {
  constructor() {}
}
