import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  Output,
  Renderer2,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/models';
import { TranslocoModule } from '@jsverse/transloco';
import { ModusWcButton, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import DevExpress from 'devextreme';
import { DxDataGridModule } from 'devextreme-angular';
import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { exportDataGrid } from 'devextreme/excel_exporter';
// @ts-ignore - exceljs doesn't provide type definitions
import { Workbook } from 'exceljs';
import saveAs from 'file-saver';
import { debounceTime, Subject } from 'rxjs';

import StateStoring = DevExpress.common.grids.StateStoring;

// Storage keys for data persistence
const STORAGE_KEYS = {
  GRID_STATE: 'dataGridStorage',
} as const;

const MEASUREMENT_FORMAT_OPTIONS: Intl.NumberFormatOptions = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
};

type GroupSummaryEvent = { value?: number | null };
type GroupableColumn = {
  groupIndex?: number;
  caption?: string;
  dataField?: string;
};

@Component({
  selector: 'fabui-bom-grid',
  standalone: true,
  imports: [DxDataGridModule, ModusWcButton, ModusWcIcon, TranslocoModule],
  templateUrl: './bom-grid.component.html',
  styleUrls: ['./bom-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BomGridComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly renderer = inject(Renderer2);

  private closeButtonWiringTimeoutId: number | null = null;
  private closeButtonUnlistenFn: (() => void) | null = null;
  private readonly groupPanelChanges$ = new Subject<void>();

  @Input() items: BOMItem[] = [];
  @Input() gridContainerSelector: string = '.grid-wrapper';
  @Output() readonly gridOptionChanged = new EventEmitter<DxDataGridTypes.OptionChangedEvent>();

  @ViewChild(DxDataGridComponent, { static: false }) dataGrid!: DxDataGridComponent;
  @ViewChild('gridContainer', { static: false }) gridContainer?: ElementRef<HTMLElement>;

  readonly stateStoring: StateStoring = {
    type: 'localStorage',
    enabled: true,
    storageKey: STORAGE_KEYS.GRID_STATE,
  };

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.closeButtonWiringTimeoutId !== null) {
        clearTimeout(this.closeButtonWiringTimeoutId);
      }
      this.closeButtonUnlistenFn?.();
    });

    // Use RxJS debounceTime for group panel updates instead of manual timeout management
    this.groupPanelChanges$
      .pipe(debounceTime(50), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.addGroupPanelCloseButtons());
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

  /**
   * Handle grid option changes and broadcast to parent
   */
  onGridOptionChanged(event: DxDataGridTypes.OptionChangedEvent): void {
    this.gridOptionChanged.emit(event);

    if (event.fullName?.includes('.groupIndex') || event.name === 'columns' || event.name === 'grouping') {
      this.scheduleGroupPanelCloseButtons();
    }
  }

  onGridContentReady(): void {
    this.scheduleGroupPanelCloseButtons();
  }

  private scheduleGroupPanelCloseButtons(): void {
    this.groupPanelChanges$.next();
  }

  private addGroupPanelCloseButtons(): void {
    if (!this.dataGrid?.instance) return;

    const scopeRoot = this.getGroupPanelScopeRoot();
    if (!scopeRoot) return;

    const panelItems = scopeRoot.querySelectorAll<HTMLElement>('.dx-group-panel-item');
    panelItems.forEach((item) => {
      if (item.querySelector('.group-panel-close-btn')) {
        return;
      }

      const closeBtn = this.renderer.createElement('span');
      this.renderer.addClass(closeBtn, 'group-panel-close-btn');
      this.renderer.addClass(closeBtn, 'modus-icons');
      this.renderer.setProperty(closeBtn, 'textContent', 'close');
      this.renderer.setAttribute(closeBtn, 'aria-label', 'Remove group');
      this.renderer.listen(closeBtn, 'click', (event: Event) => {
        event.preventDefault();
        event.stopPropagation();
        this.ungroupColumnForItem(item, scopeRoot);
      });

      this.renderer.appendChild(item, closeBtn);
    });
  }

  private getGroupPanelScopeRoot(): HTMLElement | null {
    const container = this.gridContainer?.nativeElement;
    if (!container) return null;

    return container.closest('.fabui-side-panel-resizable') ?? container;
  }

  private ungroupColumnForItem(item: HTMLElement, scopeRoot: HTMLElement): void {
    if (!this.dataGrid?.instance) return;

    const panelItems = Array.from(scopeRoot.querySelectorAll('.dx-group-panel-item'));
    const clickedIndex = panelItems.indexOf(item);

    const groupedColumns = this.dataGrid.instance
      .getVisibleColumns()
      .filter((column): column is GroupableColumn => {
        const typedColumn = column as GroupableColumn;
        return typeof typedColumn.groupIndex === 'number' && typedColumn.groupIndex >= 0;
      })
      .sort((left, right) => (left.groupIndex ?? 0) - (right.groupIndex ?? 0));

    const targetColumn = clickedIndex >= 0 ? groupedColumns[clickedIndex] : undefined;
    if (!targetColumn?.dataField) return;

    this.dataGrid.instance.columnOption(targetColumn.dataField, 'groupIndex', -1);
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

  // Group totals formatting
  formatGroupQuantity(e: GroupSummaryEvent): string {
    const value = e.value ?? 0;
    return value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  formatGroupWeight(e: GroupSummaryEvent): string {
    const value = e.value ?? 0;
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lb`;
  }

  formatGroupLength(e: GroupSummaryEvent): string {
    const value = e.value ?? 0;
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} in`;
  }

  formatGroupCount(e: GroupSummaryEvent): string {
    const value = e.value ?? 0;
    return `Count: ${value.toLocaleString('en-US')}`;
  }
}
