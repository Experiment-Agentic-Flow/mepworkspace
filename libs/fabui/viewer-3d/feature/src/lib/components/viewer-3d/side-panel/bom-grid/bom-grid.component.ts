import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  Renderer2,
  ViewChild,
} from '@angular/core';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/model';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ModusWcButton, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import DevExpress from 'devextreme';
import { DxDataGridModule } from 'devextreme-angular';
import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { exportDataGrid } from 'devextreme/excel_exporter';
// @ts-ignore - exceljs doesn't provide type definitions
import { BomPartsDataSourceBuilderService } from '@hcworkspace/fabui/viewer3D/data-access';
import DataSource from 'devextreme/data/data_source';
import { Workbook } from 'exceljs';
import saveAs from 'file-saver';

import StateStoring = DevExpress.common.grids.StateStoring;

// Storage keys for data persistence
const STORAGE_KEYS = {
  GRID_STATE: 'dataGridStorage',
} as const;

const MEASUREMENT_FORMAT_OPTIONS: Intl.NumberFormatOptions = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
};

type GroupSummaryEvent = { value: string | number | Date; valueText: string };

@Component({
  selector: 'fabui-bom-grid',
  standalone: true,
  imports: [DxDataGridModule, ModusWcButton, ModusWcIcon, TranslocoModule],
  templateUrl: './bom-grid.component.html',
  styleUrls: ['./bom-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [BomPartsDataSourceBuilderService],
})
export class BomGridComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly renderer = inject(Renderer2);
  private readonly translocoService = inject(TranslocoService, { optional: true });
  private readonly bomPartsDataSourceBuilderService = inject(BomPartsDataSourceBuilderService);

  private closeButtonWiringTimeoutId: number | null = null;
  private closeButtonUnlistenFn: (() => void) | null = null;
  selectedItemsCount = 0;

  dataSource!: DataSource;

  readonly remoteOperations = {
    filtering: true,
    sorting: true,
    paging: true,
    grouping: true,
    groupPaging: true,
    summary: true,
  };

  @Input() gridContainerSelector: string = '.grid-wrapper';
  @Output() readonly gridOptionChanged = new EventEmitter<DxDataGridTypes.OptionChangedEvent>();
  @Output() readonly itemsSelected = new EventEmitter<BOMItem[]>();

  @ViewChild(DxDataGridComponent, { static: false }) dataGrid!: DxDataGridComponent;
  @ViewChild('gridContainer', { static: false }) gridContainer?: ElementRef<HTMLElement>;

  // TODO: Re-implement state storage (poss. w/o item selection persistence)
  // readonly stateStoring: StateStoring = {
  //   type: 'localStorage',
  //   enabled: true,
  //   storageKey: STORAGE_KEYS.GRID_STATE,
  // };

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.closeButtonWiringTimeoutId !== null) {
        clearTimeout(this.closeButtonWiringTimeoutId);
      }
      this.closeButtonUnlistenFn?.();
    });
  }

  ngOnInit(): void {
    this.dataSource = this.bomPartsDataSourceBuilderService.getDataSource(undefined, undefined); // No particular projectId or modelId for now
  }

  refreshData(): void {
    this.dataSource.reload();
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

      // Remove previous listener if it exists
      this.closeButtonUnlistenFn?.();

      this.renderer.setProperty(closeButton, 'textContent', 'X');
      this.renderer.setAttribute(closeButton, 'aria-label', 'Close column chooser');
      this.closeButtonUnlistenFn = this.renderer.listen(closeButton, 'click', () =>
        this.dataGrid?.instance.hideColumnChooser()
      );
    }, 100);
  }

  /**
   * Export grid data to CSV
   */
  onExportGrid(): void {
    if (!this.dataGrid?.instance) return;

    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet();
    exportDataGrid({
      component: this.dataGrid.instance,
      worksheet,
      autoFilterEnabled: true,
    }).then(() => {
      workbook.csv.writeBuffer().then((buffer: BlobPart) => {
        saveAs(
          new Blob([buffer], { type: 'application/octet-stream' }),
          `bom-export-${new Date().toISOString().split('T')[0]}.csv`
        );
      });
    });
  }

  getGridState(): unknown {
    return this.dataGrid?.instance?.state();
  }

  applyGridState(state: unknown): void {
    if (this.dataGrid?.instance && state) {
      this.dataGrid.instance.state(state as object);
    }
  }

  hideColumnChooser(): void {
    this.dataGrid?.instance?.hideColumnChooser();
  }

  onRowClick(event: DxDataGridTypes.RowClickEvent): void {
    const eventTarget = event.event?.target as HTMLElement | null;
    const isCheckboxClick = eventTarget?.closest('td.dx-command-select') !== null;
    const isDirectCheckboxClick =
      eventTarget?.closest('.dx-select-checkbox') !== null || eventTarget?.closest('.dx-checkbox') !== null;

    if (isCheckboxClick || isDirectCheckboxClick) {
      return;
    }

    // TODO: Reinstate row click selecting (disabled for Remote Ops change)
    // if (event.rowType === 'data') {
    //   const rowKey = event.key;
    //   if (this.dataGrid.instance.isRowSelected(rowKey)) {
    //     this.dataGrid.instance.deselectRows([rowKey]);
    //   } else {
    //     this.dataGrid.instance.selectRows([rowKey], true);
    //   }
    // }
  }

  onSelectionChanged(event: DxDataGridTypes.SelectionChangedEvent): void {
    if (!this.dataGrid?.instance) {
      return;
    }

    const grid = this.dataGrid.instance;

    const emittedSelectedItems = (grid.getSelectedRowsData() || event.selectedRowsData || []) as BOMItem[];
    this.emitSelectedItems(emittedSelectedItems);
  }

  private emitSelectedItems(items: BOMItem[]): void {
    this.itemsSelected.emit(items);
    this.selectedItemsCount = items.length;
    // this.dataGrid?.instance?.repaint(); // Rqd?
  }

  // Group totals formatting
  formatGroupQuantity(e: GroupSummaryEvent): string {
    const value = (e.value as number) ?? 0;
    return value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  formatGroupWeight(e: GroupSummaryEvent): string {
    const value = (e.value as number) ?? 0;
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lb`;
  }

  formatGroupLength(e: GroupSummaryEvent): string {
    const value = (e.value as number) ?? 0;
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ft`;
  }

  formatGroupCount = (e: GroupSummaryEvent): string => {
    const count = ((e.value as number) ?? 0).toLocaleString('en-US');
    return this.translocoService?.translate('viewer3D.summary.count', { count }) ?? `Count: ${count}`;
  };

  formatSelectedItemsCount = (): string => {
    const count = this.selectedItemsCount.toLocaleString('en-US');
    return this.translocoService?.translate('viewer3D.summary.selected', { count }) ?? `${count} selected`;
  };
}
