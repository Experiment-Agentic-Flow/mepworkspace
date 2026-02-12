import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, Input, OnInit, Output, signal, ViewChild, inject } from '@angular/core';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/models';
import { TranslocoModule } from '@jsverse/transloco';
import { ModusWcButton, ModusWcProgress } from '@trimble-oss/moduswebcomponents-angular';
import { DxDataGridModule, DxResizableModule } from 'devextreme-angular';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { Workbook } from 'exceljs';
import saveAs from 'file-saver';
import DevExpress from "devextreme";

import StateStoring = DevExpress.common.grids.StateStoring;


@Component({
  selector: 'fabui-side-panel',
  standalone: true,
  imports: [CommonModule, DxDataGridModule, DxResizableModule, ModusWcButton, ModusWcProgress, TranslocoModule],
  templateUrl: './side-panel.component.html',
  styleUrls: ['./side-panel.component.scss'],
})
export class SidePanelComponent implements OnInit {
  private readonly panelCollapsedKey = 'bom-panel-collapsed';
  private readonly panelWidthKey = 'bom-panel-width';
  private readonly maxPanelWidth = 1200;
  private readonly destroyRef: DestroyRef;

  @Input() items: BOMItem[] = [];
  @Input() loading = false;
  @Input() error: string | null = null;

  @Output() readonly isOpen = new EventEmitter<boolean>();
  @Output() readonly retry = new EventEmitter<void>();

  @ViewChild(DxDataGridComponent, { static: false }) dataGrid!: DxDataGridComponent;

  readonly toolbarCollapsed = signal<boolean>(localStorage.getItem(this.panelCollapsedKey) === 'true');
  readonly panelWidth = signal<number>(parseInt(localStorage.getItem(this.panelWidthKey) || '600', 10));

  readonly stateStoring: StateStoring = {
    type: 'localStorage',
    enabled: true,
    storageKey: 'dataGridStorage'
  };


  constructor() {
    // Dependency injection - belongs in constructor
    this.destroyRef = inject(DestroyRef);
  }

  ngOnInit(): void {
    // Panel width initialization - involves localStorage and DOM-related logic
    const clampedWidth = Math.min(this.panelWidth(), this.maxPanelWidth);
    this.panelWidth.set(clampedWidth);
    localStorage.setItem(this.panelWidthKey, String(clampedWidth));
  }

  close(): void {
    this.toolbarCollapsed.set(true);
    localStorage.setItem(this.panelCollapsedKey, 'true');
    this.isOpen.emit(false);
    this.dataGrid?.instance.hideColumnChooser();
  }

  toggleToolbar(): void {
    const newState = !this.toolbarCollapsed();
    this.toolbarCollapsed.set(newState);
    // Save state to localStorage
    localStorage.setItem(this.panelCollapsedKey, String(newState));
    // Emit open state (inverted because collapsed=true means closed)
    this.isOpen.emit(!newState);
    if( newState ) {
      this.dataGrid?.instance.hideColumnChooser();
    }
  }

  loadBOM(): void {
    // Reload is handled by parent component via facade
    // This method is called from the error state retry button
    this.retry.emit();
  }

  formatWeight(value: number | undefined): string {
    if (value === undefined || value === null) return '-';
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lb`;
  }

  formatLength(value: number | undefined): string {
    if (value === undefined || value === null) return '-';
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ft`;
  }

  onPanelResize(event: { width?: number }): void {
    if (event.width) {
      const clampedWidth = Math.min(event.width, this.maxPanelWidth);
      this.panelWidth.set(clampedWidth);
      localStorage.setItem(this.panelWidthKey, String(clampedWidth));
    }
  }

  onExportGrid() {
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

  toggleColumnChooser(): void {
    if (!this.dataGrid?.instance) return;

    this.dataGrid.instance.showColumnChooser();

    this.ensureColumnChooserCloseButton();
  }

  private ensureColumnChooserCloseButton(): void {
    const timeoutId = setTimeout(() => {
      const popup = document.querySelector('.dx-popup-wrapper .dx-overlay-content') as HTMLElement | null;
      if (!popup) return;

      const closeButton = popup.querySelector('.dx-popup-title-close, .dx-closebutton') as HTMLElement | null;
      if (!closeButton || closeButton.dataset['wired'] === 'true') return;

      closeButton.textContent = 'X';
      closeButton.setAttribute('aria-label', 'Close column chooser');

      const clickHandler = () => this.dataGrid?.instance.hideColumnChooser();
      closeButton.addEventListener('click', clickHandler);

      // Register cleanup when component is destroyed
      this.destroyRef.onDestroy(() => {
        closeButton.removeEventListener('click', clickHandler);
      });

      closeButton.dataset['wired'] = 'true';
    }, 100);

    // Cleanup timeout on destroy
    this.destroyRef.onDestroy(() => clearTimeout(timeoutId));
  }

}
