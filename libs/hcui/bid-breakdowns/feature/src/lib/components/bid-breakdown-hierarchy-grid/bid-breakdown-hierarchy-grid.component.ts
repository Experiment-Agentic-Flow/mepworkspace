import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnInit,
  AfterViewInit,
  Renderer2,
  ViewChild,
  inject,
  input,
  effect,
} from '@angular/core';
import {
  MEPColumnOptions,
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
  createGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import {
  BidBreakdownGridLayoutSettings,
  BidBreakdownView,
  IBidBreakdownColumnOrder,
  IBidBreakdownColumnWidth,
  IBidBreakdownSortDescriptor,
} from '@hcworkspace/hcui/bid-breakdowns/model';
import { BidBreakdownGridColumnDefinition } from '../bid-breakdown-grid/configuration/bid-breakdown-grid-column-definition';
import { createEmptyBidBreakdownGridLayoutSettings } from '../../util/bid-breakdown-grid-layout.util';
import { createExpandRowManager } from '../../util/expand-rows.util';

@Component({
  selector: 'mep-bid-breakdown-hierarchy-grid',
  templateUrl: './bid-breakdown-hierarchy-grid.component.html',
  styleUrl: './bid-breakdown-hierarchy-grid.component.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SharedUserInterfaceMepGridModule],
  providers: [BidBreakdownGridColumnDefinition],
})
export class BidBreakdownHierarchyGridComponent implements OnInit, AfterViewInit {
  @Input() parentId: string | null = null;
  @Input() allDataSource: BidBreakdownView[] = [];
  readonly rowData = input.required<{ data: BidBreakdownView }>();
  readonly gridLayoutSettings = input<BidBreakdownGridLayoutSettings>(createEmptyBidBreakdownGridLayoutSettings());
  readonly expandedIds = input<Set<string>>(new Set());

  @ViewChild(MEPGridComponent) mepGrid?: MEPGridComponent;
  private readonly columnDefinitions = inject(BidBreakdownGridColumnDefinition);
  private readonly element = inject(ElementRef);
  private readonly renderer = inject(Renderer2);

  private expandRowManager!: ReturnType<typeof createExpandRowManager>;
  gridOptions!: MEPGridOptions;
  isLeafLevel = false;
  private contentReadyHandled = false; // Ensures auto-expand runs once per component instance
  private sortInitialized = false;
  columns: MEPColumnOptions[];

  constructor() {
    effect(() => {
      const { columnWidths, columnOrder, sortDescriptors } = this.gridLayoutSettings();
      const instance = this.mepGrid?.dxGrid?.instance;
      if (!instance) return;
      if (columnWidths.length) {
        this.applyColumnWidths(columnWidths);
      }
      if (columnOrder.length) {
        this.applyColumnOrder(columnOrder);
      }
      if (sortDescriptors.length && this.sortInitialized) {
        this.applySortToGrid(instance, sortDescriptors);
      }
    });
  }

  ngOnInit(): void {
    const level = this.computeLevel(this.parentId);

    this.gridOptions = createGridOptions({
      height: 'auto',
      keyExpr: 'id',
      columns: this.buildColumnsWithSort(level),
      sorting: { mode: 'multiple' },
      scrolling: { mode: 'standard' },
      editing: { allowUpdating: false },
      showColumnHeaders: false, // Hide headers for child grids
    });

    // Use the shared Set so this instance shares expanded-state memory with all other levels
    this.expandRowManager = createExpandRowManager(this.expandedIds());

    // Filter actual children from datasource based on parentId
    const children = this.allDataSource.filter((item) => item.parentId === this.parentId);
    // Leaf level = none of the items in this grid have children of their own
    const hasGrandchildren = children.some((child) => this.allDataSource.some((item) => item.parentId === child.id));
    this.isLeafLevel = !hasGrandchildren;
    if (this.isLeafLevel) {
      this.renderer.addClass(this.element.nativeElement, 'data-grid-leaf-level');
    } else {
      // Only add masterDetail if children have descendants
      this.gridOptions.masterDetail = { enabled: true, template: 'hierarchyDetailTemplate' };
    }
    this.gridOptions.dataSource = children.length > 0 ? children : [];
    this.gridOptions.onRowPrepared = (e: any) => {
      // Bold every row at a parent level; the lowest (leaf) level stays normal.
      if (e.rowType === 'data') {
        e.rowElement?.classList.toggle('bid-breakdown-parent-row', !this.isLeafLevel);
      }
    };
    this.gridOptions.onRowExpanded = this.expandRowManager.onRowExpanded;
    this.gridOptions.onRowCollapsed = this.expandRowManager.onRowCollapsed;
    this.gridOptions.onContentReady = (e: any) => this.onContentReady(e, children);
  }

  ngAfterViewInit(): void {
    const widths = this.gridLayoutSettings().columnWidths;
    if (widths.length && this.mepGrid?.dxGrid?.instance) {
      this.applyColumnWidths(widths);
    }

    const order = this.gridLayoutSettings().columnOrder;
    if (order.length && this.mepGrid?.dxGrid?.instance) {
      this.applyColumnOrder(order);
    }
  }

  private applyColumnWidths(widths: IBidBreakdownColumnWidth[]): void {
    this.applyColumnOptions(
      'width',
      widths.map(({ dataField, width }) => ({ dataField, value: width }))
    );
  }

  private applyColumnOrder(order: IBidBreakdownColumnOrder[]): void {
    this.applyColumnOptions(
      'visibleIndex',
      order.map(({ dataField, visibleIndex }) => ({ dataField, value: visibleIndex }))
    );
  }

  private applyColumnOptions(
    optionKey: 'width' | 'visibleIndex',
    entries: { dataField: string; value: number | string }[]
  ): void {
    const instance = this.mepGrid!.dxGrid!.instance;
    instance.beginUpdate();
    entries.forEach(({ dataField, value }) => {
      instance.columnOption(dataField, optionKey, value);
    });
    instance.endUpdate();
  }

  /** Clones the parent columns and applies the current sort state so DevExtreme uses each column's sortingMethod */
  private buildColumnsWithSort(level: number): MEPColumnOptions[] {
    this.columns = this.columnDefinitions.getColumns(level);
    const descriptors = this.gridLayoutSettings().sortDescriptors;

    if (!descriptors.length) {
      return [...this.columns];
    }

    return this.columns.map((col) => {
      const sortInfo = descriptors.find((s) => s.dataField === col.dataField);
      if (sortInfo) {
        return { ...col, sortOrder: sortInfo.sortOrder, sortIndex: sortInfo.sortIndex };
      }
      const { sortOrder, sortIndex, ...rest } = col as any;
      return rest as MEPColumnOptions;
    });
  }

  private applySortToGrid(instance: any, descriptors: IBidBreakdownSortDescriptor[]): void {
    instance.beginUpdate();
    (instance.getVisibleColumns() as any[])
      .filter((col: any) => col.dataField && col.sortOrder)
      .forEach((col: any) => {
        instance.columnOption(col.dataField, 'sortOrder', undefined);
      });
    descriptors.forEach(({ dataField, sortOrder, sortIndex }) => {
      instance.columnOption(dataField, 'sortOrder', sortOrder);
      instance.columnOption(dataField, 'sortIndex', sortIndex);
    });
    instance.endUpdate();
  }

  /**
   * Computes the hierarchy level of the rows rendered in this detail grid by walking the
   * parentId chain up to the root. Children of a root row are level 1, their children level 2, etc.
   */
  private onContentReady(e: any, children: BidBreakdownView[]): void {
    if (this.contentReadyHandled) return;
    this.contentReadyHandled = true;
    this.sortInitialized = true;

    const descriptors = this.gridLayoutSettings().sortDescriptors;
    if (descriptors.length) {
      this.applySortToGrid(e.component, descriptors);
    }

    const ids = this.expandedIds();
    if (!ids.size) return;
    children.forEach((child) => {
      if (ids.has(child.id!)) {
        e.component.expandRow(child.id);
      }
    });
  }

  private computeLevel(parentId: string | null): number {
    let level = 0;
    let currentId = parentId;
    while (currentId != null) {
      level++;
      const parent = this.allDataSource.find((item) => item.id === currentId);
      currentId = parent?.parentId ?? null;
    }
    return level;
  }
}
