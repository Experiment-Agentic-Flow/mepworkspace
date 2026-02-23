import { ChangeDetectionStrategy, Component, DestroyRef, EventEmitter, inject, Input, Output, ViewChild } from '@angular/core';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/models';
import { TranslocoModule } from '@jsverse/transloco';
import { ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';
import DevExpress from 'devextreme';
import { DxDataGridModule } from 'devextreme-angular';
import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { exportDataGrid } from 'devextreme/excel_exporter';
// @ts-ignore - exceljs doesn't provide type definitions
import { Workbook } from 'exceljs';
import saveAs from 'file-saver';

import StateStoring = DevExpress.common.grids.StateStoring;

// Storage keys for data persistence
const STORAGE_KEYS = {
  GRID_STATE: 'dataGridStorage'
} as const;

const MEASUREMENT_FORMAT_OPTIONS: Intl.NumberFormatOptions = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
};

@Component({
  selector: 'fabui-bom-grid',
  standalone: true,
  imports: [DxDataGridModule, ModusWcButton, TranslocoModule],
  templateUrl: './bom-grid.component.html',
  styleUrls: ['./bom-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BomGridComponent {
  private readonly destroyRef = inject(DestroyRef);
  private closeButtonWiringTimeoutId: number | null = null;
  private wiredCloseButton: HTMLElement | null = null;
  private removeCloseButtonClickHandler: (() => void) | null = null;

  @Input() items: BOMItem[] = [];
  @Input() gridContainerSelector: string = '.grid-wrapper';
  @Output() readonly gridOptionChanged = new EventEmitter<DxDataGridTypes.OptionChangedEvent>();

  @ViewChild(DxDataGridComponent, { static: false }) dataGrid!: DxDataGridComponent;

  readonly stateStoring: StateStoring = {
    type: 'localStorage',
    enabled: true,
    storageKey: STORAGE_KEYS.GRID_STATE
  };

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.closeButtonWiringTimeoutId !== null) {
        clearTimeout(this.closeButtonWiringTimeoutId);
      }
      this.removeCloseButtonClickHandler?.();
      this.removeCloseButtonClickHandler = null;
      this.wiredCloseButton = null;
    });
  }

  /**
   * Format weight value with proper localization
   */
  formatWeight(value: number | undefined): string {
    return this.formatMeasurement(value, 'lb');
  }

  /**
   * Format length value with proper localization
   */
  formatLength(value: number | undefined): string {
    return this.formatMeasurement(value, 'ft');
  }

  private formatMeasurement(value: number | undefined, unit: 'lb' | 'ft'): string {
    if (value === undefined || value === null) return '-';
    return `${value.toLocaleString('en-US', MEASUREMENT_FORMAT_OPTIONS)} ${unit}`;
  }

  /**
   * Toggle column chooser visibility
   */
  toggleColumnChooser(): void {
    if (!this.dataGrid?.instance) return;

    this.dataGrid.instance.showColumnChooser();

    this.ensureColumnChooserCloseButton();
  }

  /**
   * Ensure column chooser has proper close button styling and functionality
   */
  private ensureColumnChooserCloseButton(): void {
    if (this.closeButtonWiringTimeoutId !== null) {
      clearTimeout(this.closeButtonWiringTimeoutId);
    }

    this.closeButtonWiringTimeoutId = window.setTimeout(() => {
      this.closeButtonWiringTimeoutId = null;

      const popup = document.querySelector('.dx-popup-wrapper .dx-overlay-content') as HTMLElement | null;
      if (!popup) return;

      const closeButton = popup.querySelector('.dx-popup-title-close, .dx-closebutton') as HTMLElement | null;
      if (!closeButton) return;

      if (this.wiredCloseButton === closeButton) {
        return;
      }

      this.removeCloseButtonClickHandler?.();
      this.removeCloseButtonClickHandler = null;

      closeButton.textContent = 'X';
      closeButton.setAttribute('aria-label', 'Close column chooser');

      const clickHandler = () => this.dataGrid?.instance.hideColumnChooser();
      closeButton.addEventListener('click', clickHandler);
      this.removeCloseButtonClickHandler = () => {
        closeButton.removeEventListener('click', clickHandler);
      };
      this.wiredCloseButton = closeButton;
    }, 100);
  }

  /**
   * Export grid data to CSV
   */
  onExportGrid(): void {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet();
    exportDataGrid({
      component: this.dataGrid.instance,
      worksheet,
      autoFilterEnabled: true,
    }).then(() => {
      workbook.csv.writeBuffer().then((buffer: any) => {
        saveAs(
          new Blob([buffer], { type: 'application/octet-stream' }),
          `bom-export-${new Date().toISOString().split('T')[0]}.csv`
        );
      });
    });
  }

  /**
   * Handle grid option changes and broadcast to parent
   */
  onGridOptionChanged(event: DxDataGridTypes.OptionChangedEvent): void {
    this.gridOptionChanged.emit(event);
  }

  /**
   * Get current grid state
   */
  getGridState(): unknown {
    return this.dataGrid?.instance?.state();
  }

  /**
   * Apply state to grid
   */
  applyGridState(state: unknown): void {
    if (this.dataGrid?.instance && state) {
      this.dataGrid.instance.state(state as object);
    }
  }

  /**
   * Hide column chooser
   */
  hideColumnChooser(): void {
    this.dataGrid?.instance?.hideColumnChooser();
  }
}
