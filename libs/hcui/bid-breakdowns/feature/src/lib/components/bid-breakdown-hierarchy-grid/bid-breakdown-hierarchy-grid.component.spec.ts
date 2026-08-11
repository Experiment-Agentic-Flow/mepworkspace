import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BidBreakdownGridLayoutSettings, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { MEPColumnOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockService } from 'ng-mocks';

import { BidBreakdownGridColumnDefinition } from '../bid-breakdown-grid/configuration/bid-breakdown-grid-column-definition';
import { BidBreakdownHierarchyGridComponent } from './bid-breakdown-hierarchy-grid.component';

describe('BidBreakdownHierarchyGridComponent', () => {
  let fixture: ComponentFixture<BidBreakdownHierarchyGridComponent>;
  let component: BidBreakdownHierarchyGridComponent;
  let columnDefinitionsMock: BidBreakdownGridColumnDefinition;

  type ContentReadyEvent = Parameters<NonNullable<MEPGridOptions['onContentReady']>>[0];
  type RowPreparedEvent = Parameters<NonNullable<MEPGridOptions['onRowPrepared']>>[0];
  type RowExpandedEvent = Parameters<NonNullable<MEPGridOptions['onRowExpanded']>>[0];
  type RowCollapsedEvent = Parameters<NonNullable<MEPGridOptions['onRowCollapsed']>>[0];

  interface VisibleColumn {
    dataField?: string;
    sortOrder?: 'asc' | 'desc';
  }

  interface GridInstanceMock {
    beginUpdate: jest.Mock;
    columnOption: jest.Mock;
    endUpdate: jest.Mock;
    expandRow: jest.Mock;
    getVisibleColumns: jest.Mock;
    getRowIndexByKey: jest.Mock;
    getRowElement: jest.Mock;
  }

  const baseColumns: MEPColumnOptions[] = [
    { dataField: 'description', sortOrder: 'asc', sortIndex: 0 },
    { dataField: 'totalCost', sortOrder: 'desc', sortIndex: 1 },
    { dataField: 'quantity' },
  ];

  const createRow = (id: string | undefined, parentId: string | null): BidBreakdownView => ({
    id,
    parentId,
    description: id ?? 'missing id',
    totalCost: 0,
    totalPerQty: 0,
    quantity: 0,
    materialCost: 0,
    totalLaborHrs: 0,
    totalLaborCost: 0,
    laborCost: 0,
    laborHrs: 0,
    laborFactCost: 0,
    laborFactHrs: 0,
    indLaborCost: 0,
    indLaborHrs: 0,
    equipmentCost: 0,
    generalExpensesCost: 0,
    subContractorsCost: 0,
    quotesCost: 0,
    adjustmentsCost: 0,
    overheadCost: 0,
    markupCost: 0,
    materialPerQty: 0,
    totalLaborPerQty: 0,
    equipmentPerQty: 0,
    genExpPerQty: 0,
    subcontractorsPerQty: 0,
    quotesPerQty: 0,
    overheadPerQty: 0,
    markupPerQty: 0,
    adjustmentsPerQty: 0,
  });

  const createLayout = (overrides: Partial<BidBreakdownGridLayoutSettings> = {}): BidBreakdownGridLayoutSettings => ({
    columnWidths: [],
    columnOrder: [],
    sortDescriptors: [],
    ...overrides,
  });

  const createGrid = (columns: VisibleColumn[] = []): GridInstanceMock => ({
    beginUpdate: jest.fn(),
    columnOption: jest.fn(),
    endUpdate: jest.fn(),
    expandRow: jest.fn(),
    getVisibleColumns: jest.fn().mockReturnValue(columns),
    getRowIndexByKey: jest.fn().mockReturnValue(2),
    getRowElement: jest.fn().mockReturnValue([]),
  });

  const createComponent = (): void => {
    fixture = TestBed.createComponent(BidBreakdownHierarchyGridComponent);
    component = fixture.componentInstance;
  };

  const attachGrid = (grid: GridInstanceMock): void => {
    component.mepGrid = { dxGrid: { instance: grid } } as unknown as MEPGridComponent;
  };

  const initialize = (
    options: {
      parentId?: string | null;
      data?: BidBreakdownView[];
      layout?: BidBreakdownGridLayoutSettings;
      expandedIds?: Set<string>;
      grid?: GridInstanceMock;
    } = {}
  ): void => {
    createComponent();
    component.parentId = options.parentId ?? null;
    component.allDataSource = options.data ?? [];
    if (options.layout) {
      fixture.componentRef.setInput('gridLayoutSettings', options.layout);
    }
    if (options.expandedIds) {
      fixture.componentRef.setInput('expandedIds', options.expandedIds);
    }
    fixture.detectChanges();
    if (options.grid) {
      attachGrid(options.grid);
    }
  };

  const contentReady = (grid: GridInstanceMock): void => {
    component.gridOptions.onContentReady?.({ component: grid } as unknown as ContentReadyEvent);
  };

  beforeEach(() => {
    jest.resetAllMocks();
    columnDefinitionsMock = MockService(BidBreakdownGridColumnDefinition, {
      getColumns: jest.fn().mockReturnValue([{ dataField: 'description' }]),
    });
    TestBed.configureTestingModule({ imports: [BidBreakdownHierarchyGridComponent] }).overrideComponent(
      BidBreakdownHierarchyGridComponent,
      {
        set: {
          template: '',
          imports: [],
          providers: [{ provide: BidBreakdownGridColumnDefinition, useValue: columnDefinitionsMock }],
        },
      }
    );
  });

  describe('hierarchy initialization', () => {
    it('should configure a level-zero leaf grid and filter root children', () => {
      const root = createRow('root', null);
      initialize({ data: [root, createRow('unrelated', 'other')] });

      expect(columnDefinitionsMock.getColumns).toHaveBeenCalledWith(0);
      expect(component.gridOptions).toEqual(
        expect.objectContaining({
          height: 'auto',
          keyExpr: 'id',
          dataSource: [root],
          sorting: { mode: 'multiple' },
          scrolling: { mode: 'standard' },
          editing: expect.objectContaining({ allowUpdating: false }),
          showColumnHeaders: false,
        })
      );
      expect(component.isLeafLevel).toBe(true);
      expect(fixture.nativeElement.classList.contains('data-grid-leaf-level')).toBe(true);
      expect(component.gridOptions.masterDetail).toBeUndefined();
    });

    it('should compute a nested hierarchy level by walking the parent chain', () => {
      const root = createRow('root', null);
      const parent = createRow('parent', 'root');
      const child = createRow('child', 'parent');
      initialize({ parentId: 'parent', data: [root, parent, child] });

      expect(columnDefinitionsMock.getColumns).toHaveBeenCalledWith(2);
      expect(component.gridOptions.dataSource).toEqual([child]);
    });

    it('should stop computing a level when a parent is missing', () => {
      const child = createRow('child', 'missing');
      initialize({ parentId: 'missing', data: [child] });

      expect(columnDefinitionsMock.getColumns).toHaveBeenCalledWith(1);
      expect(component.gridOptions.dataSource).toEqual([child]);
    });

    it('should enable master detail when filtered children have descendants', () => {
      const child = createRow('child', 'root');
      initialize({ parentId: 'root', data: [child, createRow('grandchild', 'child')] });

      expect(component.isLeafLevel).toBe(false);
      expect(component.gridOptions.dataSource).toEqual([child]);
      expect(component.gridOptions.masterDetail).toEqual({ enabled: true, template: 'hierarchyDetailTemplate' });
      expect(fixture.nativeElement.classList.contains('data-grid-leaf-level')).toBe(false);
    });

    it('should use an empty datasource when no children match', () => {
      initialize({ parentId: 'root', data: [createRow('other', null)] });

      expect(component.gridOptions.dataSource).toEqual([]);
      expect(component.isLeafLevel).toBe(true);
    });
  });

  describe('column building', () => {
    it('should clone columns when there are no sort descriptors', () => {
      jest.spyOn(columnDefinitionsMock, 'getColumns').mockReturnValue(baseColumns);

      initialize();

      expect(component.gridOptions.columns).toEqual(baseColumns);
      expect(component.gridOptions.columns).not.toBe(baseColumns);
    });

    it('should decorate matching columns and remove stale sorting from unmatched columns', () => {
      jest.spyOn(columnDefinitionsMock, 'getColumns').mockReturnValue(baseColumns);

      initialize({
        layout: createLayout({
          sortDescriptors: [{ dataField: 'quantity', sortOrder: 'desc', sortIndex: 0 }],
        }),
      });

      expect(component.gridOptions.columns).toEqual([
        { dataField: 'description' },
        { dataField: 'totalCost' },
        { dataField: 'quantity', sortOrder: 'desc', sortIndex: 0 },
      ]);
      expect(component.columns).toBe(baseColumns);
    });
  });

  describe('content ready', () => {
    it('should sort and restore remembered child expansions only once', () => {
      const grid = createGrid([
        { dataField: 'description', sortOrder: 'asc' },
        { dataField: 'totalCost' },
        { sortOrder: 'desc' },
      ]);
      initialize({
        parentId: 'root',
        data: [createRow('first', 'root'), createRow('second', 'root'), createRow(undefined, 'root')],
        layout: createLayout({
          sortDescriptors: [{ dataField: 'quantity', sortOrder: 'desc', sortIndex: 0 }],
        }),
        expandedIds: new Set(['first']),
      });

      contentReady(grid);

      expect(grid.beginUpdate).toHaveBeenCalledTimes(1);
      expect(grid.columnOption).toHaveBeenNthCalledWith(1, 'description', 'sortOrder', undefined);
      expect(grid.columnOption).toHaveBeenNthCalledWith(2, 'quantity', 'sortOrder', 'desc');
      expect(grid.columnOption).toHaveBeenNthCalledWith(3, 'quantity', 'sortIndex', 0);
      expect(grid.endUpdate).toHaveBeenCalledTimes(1);
      expect(grid.expandRow).toHaveBeenCalledTimes(1);
      expect(grid.expandRow).toHaveBeenCalledWith('first');
    });

    it('should skip sorting and expansion when persisted state is empty', () => {
      const grid = createGrid();
      initialize();

      contentReady(grid);

      expect(grid.beginUpdate).not.toHaveBeenCalled();
      expect(grid.getVisibleColumns).not.toHaveBeenCalled();
      expect(grid.expandRow).not.toHaveBeenCalled();
    });

    it('should only run sort and expansion logic on the first onContentReady call, ignoring subsequent calls', () => {
      const grid = createGrid([{ dataField: 'description', sortOrder: 'asc' }]);
      initialize({
        parentId: 'root',
        data: [createRow('first', 'root')],
        layout: createLayout({
          sortDescriptors: [{ dataField: 'quantity', sortOrder: 'desc', sortIndex: 0 }],
        }),
        expandedIds: new Set(['first']),
      });

      contentReady(grid);
      jest.clearAllMocks();
      contentReady(grid);

      expect(grid.beginUpdate).not.toHaveBeenCalled();
      expect(grid.getVisibleColumns).not.toHaveBeenCalled();
      expect(grid.columnOption).not.toHaveBeenCalled();
      expect(grid.endUpdate).not.toHaveBeenCalled();
      expect(grid.expandRow).not.toHaveBeenCalled();
    });

    it('should not re-run sort/expansion on a second call even when a different grid instance is passed', () => {
      const firstGrid = createGrid([{ dataField: 'description', sortOrder: 'asc' }]);
      const secondGrid = createGrid([{ dataField: 'description', sortOrder: 'asc' }]);
      initialize({
        parentId: 'root',
        data: [createRow('first', 'root')],
        layout: createLayout({
          sortDescriptors: [{ dataField: 'quantity', sortOrder: 'desc', sortIndex: 0 }],
        }),
        expandedIds: new Set(['first']),
      });

      contentReady(firstGrid);
      contentReady(secondGrid);

      expect(secondGrid.beginUpdate).not.toHaveBeenCalled();
      expect(secondGrid.expandRow).not.toHaveBeenCalled();
    });
  });

  describe('rows', () => {
    it('should add parent styling to data rows at non-leaf levels', () => {
      const rowElement = document.createElement('div');
      const child = createRow('child', 'root');
      initialize({ parentId: 'root', data: [child, createRow('grandchild', 'child')] });

      component.gridOptions.onRowPrepared?.({ rowType: 'data', rowElement } as unknown as RowPreparedEvent);

      expect(rowElement.classList.contains('bid-breakdown-parent-row')).toBe(true);
    });

    it('should remove parent styling from data rows at leaf levels', () => {
      const rowElement = document.createElement('div');
      rowElement.classList.add('bid-breakdown-parent-row');
      initialize();

      component.gridOptions.onRowPrepared?.({ rowType: 'data', rowElement } as unknown as RowPreparedEvent);

      expect(rowElement.classList.contains('bid-breakdown-parent-row')).toBe(false);
    });

    it('should ignore non-data rows and tolerate a missing row element', () => {
      const rowElement = document.createElement('div');
      initialize();

      component.gridOptions.onRowPrepared?.({ rowType: 'header', rowElement } as unknown as RowPreparedEvent);
      component.gridOptions.onRowPrepared?.({ rowType: 'data', rowElement: undefined } as unknown as RowPreparedEvent);

      expect(rowElement.className).toBe('');
    });

    it('should share expansion state and add expanded styling', () => {
      const expandedIds = new Set<string>();
      const rowElement = document.createElement('div');
      const grid = createGrid();
      grid.getRowElement.mockReturnValue([rowElement]);
      initialize({ expandedIds });

      component.gridOptions.onRowExpanded?.({ key: 'row-1', component: grid } as unknown as RowExpandedEvent);

      expect(expandedIds.has('row-1')).toBe(true);
      expect(grid.getRowIndexByKey).toHaveBeenCalledWith('row-1');
      expect(grid.getRowElement).toHaveBeenCalledWith(2);
      expect(rowElement.classList.contains('row-expanded')).toBe(true);
    });

    it('should remove expansion state and expanded styling on collapse', () => {
      const expandedIds = new Set(['row-1']);
      const rowElement = document.createElement('div');
      rowElement.classList.add('row-expanded');
      const grid = createGrid();
      grid.getRowElement.mockReturnValue([rowElement]);
      initialize({ expandedIds });

      component.gridOptions.onRowCollapsed?.({ key: 'row-1', component: grid } as unknown as RowCollapsedEvent);

      expect(expandedIds.has('row-1')).toBe(false);
      expect(grid.getRowIndexByKey).toHaveBeenCalledWith('row-1');
      expect(grid.getRowElement).toHaveBeenCalledWith(2);
      expect(rowElement.classList.contains('row-expanded')).toBe(false);
    });

    it('should tolerate missing row elements during expand and collapse operations', () => {
      const grid = createGrid();
      grid.getRowElement.mockReturnValue(undefined);
      initialize();

      component.gridOptions.onRowExpanded?.({ key: 'row-1', component: grid } as unknown as RowExpandedEvent);
      component.gridOptions.onRowCollapsed?.({ key: 'row-1', component: grid } as unknown as RowCollapsedEvent);

      expect(grid.getRowElement).toHaveBeenCalledTimes(2);
    });
  });

  describe('layout application', () => {
    it('should apply widths and order after view initialization', () => {
      const grid = createGrid();
      createComponent();
      fixture.componentRef.setInput(
        'gridLayoutSettings',
        createLayout({
          columnWidths: [
            { dataField: 'description', width: 180 },
            { dataField: 'quantity', width: '25%' },
          ],
          columnOrder: [{ dataField: 'quantity', visibleIndex: 0 }],
        })
      );
      attachGrid(grid);

      component.ngAfterViewInit();

      expect(grid.beginUpdate).toHaveBeenCalledTimes(2);
      expect(grid.columnOption).toHaveBeenCalledWith('description', 'width', 180);
      expect(grid.columnOption).toHaveBeenCalledWith('quantity', 'width', '25%');
      expect(grid.columnOption).toHaveBeenCalledWith('quantity', 'visibleIndex', 0);
      expect(grid.endUpdate).toHaveBeenCalledTimes(2);
    });

    it('should skip after-view operations for empty settings', () => {
      const grid = createGrid();
      createComponent();
      attachGrid(grid);

      component.ngAfterViewInit();

      expect(grid.beginUpdate).not.toHaveBeenCalled();
    });

    it('should skip after-view operations when the grid is unavailable', () => {
      createComponent();
      fixture.componentRef.setInput(
        'gridLayoutSettings',
        createLayout({
          columnWidths: [{ dataField: 'description', width: 100 }],
          columnOrder: [{ dataField: 'description', visibleIndex: 0 }],
        })
      );

      expect(() => component.ngAfterViewInit()).not.toThrow();
    });

    it('should react to width and order signal changes when a grid is available', () => {
      const grid = createGrid();
      initialize({ grid });
      jest.clearAllMocks();

      fixture.componentRef.setInput(
        'gridLayoutSettings',
        createLayout({
          columnWidths: [{ dataField: 'description', width: 240 }],
          columnOrder: [{ dataField: 'description', visibleIndex: 2 }],
        })
      );
      fixture.detectChanges();

      expect(grid.columnOption).toHaveBeenCalledWith('description', 'width', 240);
      expect(grid.columnOption).toHaveBeenCalledWith('description', 'visibleIndex', 2);
      expect(grid.beginUpdate).toHaveBeenCalledTimes(2);
      expect(grid.endUpdate).toHaveBeenCalledTimes(2);
    });

    it('should guard width and order effects when the grid is unavailable', () => {
      initialize();
      fixture.componentRef.setInput(
        'gridLayoutSettings',
        createLayout({
          columnWidths: [{ dataField: 'description', width: 240 }],
          columnOrder: [{ dataField: 'description', visibleIndex: 2 }],
        })
      );

      expect(() => fixture.detectChanges()).not.toThrow();
    });

    it('should guard width and order effects for empty settings when a grid is available', () => {
      const grid = createGrid();
      initialize({ grid });

      fixture.componentRef.setInput('gridLayoutSettings', createLayout());
      fixture.detectChanges();

      expect(grid.beginUpdate).not.toHaveBeenCalled();
    });
  });

  describe('reactive sorting', () => {
    it('should apply changed sort descriptors after content ready', () => {
      const grid = createGrid([{ dataField: 'description', sortOrder: 'asc' }, { dataField: 'totalCost' }]);
      initialize({ grid });
      contentReady(grid);
      jest.clearAllMocks();

      fixture.componentRef.setInput(
        'gridLayoutSettings',
        createLayout({
          sortDescriptors: [{ dataField: 'totalCost', sortOrder: 'desc', sortIndex: 0 }],
        })
      );
      fixture.detectChanges();

      expect(grid.columnOption).toHaveBeenNthCalledWith(1, 'description', 'sortOrder', undefined);
      expect(grid.columnOption).toHaveBeenNthCalledWith(2, 'totalCost', 'sortOrder', 'desc');
      expect(grid.columnOption).toHaveBeenNthCalledWith(3, 'totalCost', 'sortIndex', 0);
      expect(grid.beginUpdate).toHaveBeenCalledTimes(1);
      expect(grid.endUpdate).toHaveBeenCalledTimes(1);
    });

    it('should guard sort effects before content ready and without a grid instance', () => {
      const grid = createGrid();
      initialize({ grid });
      jest.clearAllMocks();
      fixture.componentRef.setInput(
        'gridLayoutSettings',
        createLayout({
          sortDescriptors: [{ dataField: 'description', sortOrder: 'asc', sortIndex: 0 }],
        })
      );
      fixture.detectChanges();
      expect(grid.beginUpdate).not.toHaveBeenCalled();

      component.mepGrid = undefined;
      contentReady(grid);
      fixture.componentRef.setInput(
        'gridLayoutSettings',
        createLayout({
          sortDescriptors: [{ dataField: 'description', sortOrder: 'desc', sortIndex: 0 }],
        })
      );

      expect(() => fixture.detectChanges()).not.toThrow();
      expect(grid.beginUpdate).toHaveBeenCalledTimes(1);
    });
  });
});
