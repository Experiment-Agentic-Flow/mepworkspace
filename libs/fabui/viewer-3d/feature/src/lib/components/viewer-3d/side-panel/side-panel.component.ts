import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, signal, ViewChild } from '@angular/core';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/models';
import { TranslocoModule } from '@jsverse/transloco';
import { ModusWcButton, ModusWcProgress } from '@trimble-oss/moduswebcomponents-angular';
import { DxDataGridModule, DxResizableModule } from 'devextreme-angular';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { Workbook } from 'exceljs';
import saveAs from 'file-saver';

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

  // Inputs
  @Input() items: BOMItem[] = [];
  @Input() loading = false;
  @Input() error: string | null = null;

  // Outputs
  @Output() isOpen = new EventEmitter<boolean>();
  @Output() retry = new EventEmitter<void>();

  // Child elements
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid!: DxDataGridComponent;

  // State - Load collapsed state from localStorage on initialization
  readonly toolbarCollapsed = signal<boolean>(localStorage.getItem(this.panelCollapsedKey) === 'true');

  // Panel width - Load from localStorage or use default
  readonly panelWidth = signal<number>(parseInt(localStorage.getItem(this.panelWidthKey) || '600', 10));

  ngOnInit(): void {
    const clampedWidth = Math.min(this.panelWidth(), this.maxPanelWidth);
    this.panelWidth.set(clampedWidth);
    localStorage.setItem(this.panelWidthKey, String(clampedWidth));
  }

  close(): void {
    this.toolbarCollapsed.set(true);
    localStorage.setItem(this.panelCollapsedKey, 'true');
    this.isOpen.emit(false);
  }

  toggleToolbar(): void {
    const newState = !this.toolbarCollapsed();
    this.toolbarCollapsed.set(newState);
    // Save state to localStorage
    localStorage.setItem(this.panelCollapsedKey, String(newState));
    // Emit open state (inverted because collapsed=true means closed)
    this.isOpen.emit(!newState);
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
}
