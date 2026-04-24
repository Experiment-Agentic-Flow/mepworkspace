import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ResultsGridComponent } from './results-grid.component';
import { SearchInfographicComponent } from '../search-infographic/search-infographic.component';
import { MockComponent, MockService } from 'ng-mocks';
import { createGridOptions, MEPGridComponent, MEPGridHelperService } from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import { Renderer2, provideZoneChangeDetection } from '@angular/core';
import { ResultsGridColumnFilterComponent } from '../result-grid-column-filter/result-grid-column-filter.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('ResultsGridComponent', () => {
  let component: ResultsGridComponent;
  let fixture: ComponentFixture<ResultsGridComponent>;
  let mepGridHelperService: MEPGridHelperService;
  let renderer2: Renderer2;

  beforeEach(async () => {
    jest.clearAllMocks();

    mepGridHelperService = MockService(MEPGridHelperService, {
      replaceNoDataElement: () => {},
    });

    renderer2 = {
      createElement: jest.fn(),
      appendChild: jest.fn(),
      removeChild: jest.fn(),
      setAttribute: jest.fn(),
      addClass: jest.fn(),
      removeClass: jest.fn(),
    } as unknown as Renderer2;

    TestBed.configureTestingModule({
      declarations: [
        ResultsGridComponent,
        SearchInfographicComponent,
        MockComponent(MEPGridComponent),
        MockComponent(ResultsGridColumnFilterComponent),
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
      ],
      providers: [
        { provide: TRANSLOCO_SCOPE, useValue: 'contentSearch' },
        { provide: MEPGridHelperService, useValue: mepGridHelperService },
        { provide: Renderer2, useValue: renderer2 },
        provideZoneChangeDetection()
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ResultsGridComponent);
    component = fixture.componentInstance;
    component.config = {
      gridOptions: createGridOptions({ columns: [{}] }),
      detailsOptions: createGridOptions({ columns: [{}] }),
    } as any;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('After initialisation', () => {
    it('should display the Begin Your Search image instead of the search results ONLY up until a search has been performed', () => {
      const beginYourSearchComponent = fixture.debugElement
        .query(By.directive(SearchInfographicComponent))
        .injector.get(SearchInfographicComponent);

      expect(beginYourSearchComponent).not.toBeNull();
    });

    it('should set the Begin Your Search title txt to the title in the config if set', () => {
      const fixture = TestBed.createComponent(ResultsGridComponent);
      const component = fixture.componentInstance;
      component.config = {
        gridOptions: createGridOptions({ columns: [{}] }),
        beginYourSearchTextTitle: 'test title',
        beginYourSearchTextMessage: 'test message',
      };
      fixture.detectChanges();

      const beginSearchComponent = fixture.debugElement
        .query(By.directive(SearchInfographicComponent))
        .injector.get(SearchInfographicComponent);

      expect(beginSearchComponent.title).toBe('test title');
      expect(beginSearchComponent.message).toBe('test message');
    });

    it('should set the Begin Your Search title txt to the default if not set in the config', () => {
      const beginSearchComponent = fixture.debugElement
        .query(By.directive(SearchInfographicComponent))
        .injector.get(SearchInfographicComponent);

      expect(beginSearchComponent.title).toContain('beginYourSearch.title');
      expect(beginSearchComponent.message).toContain('beginYourSearch.message');
    });
  });

  describe('Grid Display Configuration', () => {
    let grid: MEPGridComponent;
    beforeEach(() => {
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
    });

    it("should configure the grid's height to expand to the size of its parent", () => {
      expect(grid.gridOptions.height).toEqual('100%');
    });

    it('should display row highlighting when hovered over', () => {
      expect(grid.gridOptions.hoverStateEnabled).toBeTruthy();
    });

    it('should not show column lines', () => {
      expect(grid.gridOptions.showColumnLines).toBeFalsy();
    });

    it('should not wrap word of grid results', () => {
      expect(grid.gridOptions.wordWrapEnabled).toBeFalsy();
    });

    it('should not allow grid to edit the results', () => {
      expect(grid.gridOptions.editing.allowUpdating).toBeFalsy();
    });

    it('should not show grid load panel', () => {
      expect(grid.gridOptions.loadPanel.enabled).toBeFalsy();
    });

    it('should show context menu options', () => {
      expect(grid.gridOptions.showContextMenu).toBeTruthy();
    });

    it('should set the mode to multiple select if multi select is enabled', () => {
      const fixture = TestBed.createComponent(ResultsGridComponent);
      const component = fixture.componentInstance;
      component.config = {
        gridOptions: createGridOptions({
          columns: [{}],
        }),
      };
      component.enableMultiSelect = true;
      fixture.detectChanges();

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(grid.gridOptions.selection.mode).toEqual('multiple');
      expect(grid.gridOptions.selection.showCheckBoxesMode).toEqual('always');
      expect(grid.gridOptions.selection.selectAllMode).toEqual('page');
    });
    describe('Header Filter', () => {
      it('should show header filter if enableColumnFilter is true', () => {
        const fixture = TestBed.createComponent(ResultsGridComponent);
        const component = fixture.componentInstance;
        component.config = {
          gridOptions: createGridOptions({
            columns: [{}],
          }),
        };
        component.showBeginYourSearchImage = false;
        component.enableColumnFilter = true;
        fixture.detectChanges();

        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(grid.gridOptions.headerFilter.visible).toBeTruthy();
      });

      it('should not show header filter if enableColumnFilter is false', () => {
        const fixture = TestBed.createComponent(ResultsGridComponent);
        const component = fixture.componentInstance;
        component.config = {
          gridOptions: createGridOptions({
            columns: [{}],
          }),
        };
        component.showBeginYourSearchImage = false;
        component.enableColumnFilter = false;
        fixture.detectChanges();

        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(grid.gridOptions.headerFilter.visible).toBeFalsy();
      });

      it('should show search box within header filter', () => {
        expect(grid.gridOptions.headerFilter.allowSearch).toBeTruthy();
      });
    });

    describe('Pager/Paging', () => {
      it('should enable the grid paging', () => {
        expect(grid.gridOptions.paging.enabled).toBeTruthy();
      });

      it('should config the grid pager visible', () => {
        expect(grid.gridOptions.pager.visible).toEqual('auto');
      });

      it('should configure the grid paging size', () => {
        const fixture = TestBed.createComponent(ResultsGridComponent);
        component = fixture.componentInstance;
        component.showBeginYourSearchImage = false;
        component.pageSize = 7;
        component.config = {
          gridOptions: createGridOptions({
            columns: [{ dataField: 'cell-value-a' }, { dataField: 'cell-value-b', visible: false }],
          }),
        };
        fixture.detectChanges();

        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

        expect(grid.gridOptions.paging.pageSize).toEqual(7);
      });
    });

    describe('Remote Operation', () => {
      it('should enable remote operation for paging if pagination mode is server', () => {
        const fixture = TestBed.createComponent(ResultsGridComponent);
        const component = fixture.componentInstance;
        component.config = {
          gridOptions: createGridOptions({
            columns: [{}],
          }),
        };
        component.showBeginYourSearchImage = false;
        component.paginationMode = 'server';
        fixture.detectChanges();

        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(grid.gridOptions.remoteOperations).toEqual({ paging: true });
      });

      it('should not enable remote operation if pagination mode is client', () => {
        const fixture = TestBed.createComponent(ResultsGridComponent);
        const component = fixture.componentInstance;
        component.config = {
          gridOptions: createGridOptions({
            columns: [{}],
          }),
        };
        component.showBeginYourSearchImage = false;
        component.paginationMode = 'client';
        fixture.detectChanges();

        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(grid.gridOptions.remoteOperations).toBeFalsy();
      });
    });

    describe('Sorting', () => {
      it('should set sorting mode', () => {
        const fixture = TestBed.createComponent(ResultsGridComponent);
        const component = fixture.componentInstance;
        component.config = {
          gridOptions: createGridOptions({
            columns: [{}],
            sorting: { mode: 'single' },
          }),
        };
        fixture.detectChanges();

        component.sortingMode = 'multiple';

        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(grid.gridOptions.sorting.mode).toEqual('multiple');
      });

      it('should clear sorting when sorting mode is updated', () => {
        const fixture = TestBed.createComponent(ResultsGridComponent);
        const component = fixture.componentInstance;
        component.config = {
          gridOptions: createGridOptions({
            columns: [{}],
            sorting: { mode: 'single' },
          }),
        };
        fixture.detectChanges();

        component.resultsGrid = {
          dxGrid: {
            instance: {
              clearSorting: () => {},
            },
          },
        } as any;

        jest.spyOn(component.resultsGrid.dxGrid.instance, 'clearSorting');
        component.sortingMode = 'multiple';

        expect(component.resultsGrid.dxGrid.instance.clearSorting).toHaveBeenCalled();
      });
    });
  });

  describe('Grid Column Configuration', () => {
    it('should allow columns to be resized', () => {
      const fixture = TestBed.createComponent(ResultsGridComponent);
      const component = fixture.componentInstance;
      component.config = {
        gridOptions: createGridOptions({
          columns: [{ dataField: 'cell-value-a' }, { dataField: 'cell-value-b', visible: false }],
        }),
      };
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(grid.gridOptions.allowColumnResizing).toBeTruthy();
    });

    it('should allow columns to be re-ordered', () => {
      const fixture = TestBed.createComponent(ResultsGridComponent);
      const component = fixture.componentInstance;
      component.config = {
        gridOptions: createGridOptions({
          columns: [{ dataField: 'cell-value-a' }, { dataField: 'cell-value-b', visible: false }],
        }),
      };
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(grid.gridOptions.allowColumnReordering).toBeTruthy();
    });
  });

  describe('Grid details columns configuration', () => {
    it('should set the details grid columns from the config', () => {
      expect(component.detailsGridOptions).toBeDefined();
    });

    it('should configure masterDetail grid option', () => {
      expect(component.gridOptions.masterDetail.enabled).toBeTrue();
      expect(component.gridOptions.masterDetail.template).toEqual('expandedRowTemplate');
    });
  });

  describe('Grid Options stateStoring', () => {
    it('should be disabled when customSave is not defined', () => {
      const fixture = TestBed.createComponent(ResultsGridComponent);
      const component = fixture.componentInstance;
      component.config = {
        gridOptions: createGridOptions({
          columns: [{}],
          stateStoring: {
            customSave: undefined,
          },
        }),
      };

      component.ngOnInit();

      expect(component.gridOptions.stateStoring.enabled).toEqual(false);
    });

    it('should be enabled when customSave is defined', () => {
      const fixture = TestBed.createComponent(ResultsGridComponent);
      const component = fixture.componentInstance;
      component.config = {
        gridOptions: createGridOptions({
          columns: [{}],
          stateStoring: {
            enabled: true,
            customSave: jest.fn(),
          },
        }),
      };

      component.ngOnInit();

      expect(component.gridOptions.stateStoring.enabled).toEqual(true);
    });
  });

  describe('onRowDblClicked', () => {
    it('should emit on double click', () => {
      const spy = jest.spyOn(component.rowDblClicked, 'emit');
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      grid.gridOptions.onRowDblClick({} as any);

      expect(spy).toHaveBeenCalled();
    });

     it('should not emit on double click if rowType is detail', () => {
      const spy = jest.spyOn(component.rowDblClicked, 'emit');
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      grid.gridOptions.onRowDblClick({ rowType: 'detail' } as any);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('onSelectionChanged', () => {
    it('should emit selected items changed event', () => {
      const spy = jest.spyOn(component.selectedItemsChanged, 'emit');
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      grid.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(spy).toHaveBeenCalledWith([{ id: '1' }]);
    });
  });

  describe('onContentReady', () => {
    it('should emit component busy false when grid content is ready', () => {
      component.showBeginYourSearchImage = false;
      const spy = jest.spyOn(component.componentBusyChange, 'emit');
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      grid.gridOptions.onContentReady({} as any);

      expect(spy).toHaveBeenCalledWith(false);
    });
  });

  describe('onOptionChanged', () => {
    it('should clear the current selected item if multi select is disabled and the current page was changed', () => {
      component.enableMultiSelect = false;
      component.resultsGrid = {
        dxGrid: {
          instance: {
            clearSelection: () => {},
          },
        },
      } as any;
      const spy = jest.spyOn(component.resultsGrid.dxGrid.instance, 'clearSelection');
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      grid.gridOptions.onOptionChanged({ fullName: 'paging.pageIndex' } as any);

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('Select Rows', () => {
    it('should select grid row when items are selected and multi select is disabled', () => {
      component.resultsGrid = {
        dxGrid: {
          instance: {
            selectRows: (keys, preserve) => {},
          },
        },
      } as any;
      jest.spyOn(component.resultsGrid.dxGrid.instance, 'selectRows');

      component.enableMultiSelect = false;
      component.selectedItems = [{ id: '1' }];

      expect(component.resultsGrid.dxGrid.instance.selectRows).toHaveBeenCalledWith(['1'], false);
    });

    it('should NOT select grid row when items are selected and multi select is enabled', () => {
      component.resultsGrid = {
        dxGrid: {
          instance: {
            selectRows: (keys, preserve) => {},
          },
        },
      } as any;
      jest.spyOn(component.resultsGrid.dxGrid.instance, 'selectRows');

      component.enableMultiSelect = true;
      component.selectedItems = [{ id: '1' }];

      expect(component.resultsGrid.dxGrid.instance.selectRows).not.toHaveBeenCalled();
    });

    it('should clear row selection when no items are selected', () => {
      component.resultsGrid = {
        dxGrid: {
          instance: {
            clearSelection: () => {},
          },
        },
      } as any;
      jest.spyOn(component.resultsGrid.dxGrid.instance, 'clearSelection');

      component.selectedItems = null;

      expect(component.resultsGrid.dxGrid.instance.clearSelection).toHaveBeenCalled();
    });
  });

  describe('Set Search Results', () => {
    beforeEach(() => {
      component.resultsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
            clearFilter: jest.fn(),
          },
        },
      } as any;
    });

    it('should emit component is busy when search results are available', () => {
      component.showBeginYourSearchImage = false;
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      jest.spyOn(gridDataSource, 'reload');
      jest.spyOn(component.componentBusyChange, 'emit');

      component.setSearchResults(['1', '2']);

      expect(component.componentBusyChange.emit).toHaveBeenCalledWith(true);
    });

    it('should emit component is busy when totalCount greater than zero', () => {
      component.showBeginYourSearchImage = false;
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      jest.spyOn(gridDataSource, 'reload');
      jest.spyOn(component.componentBusyChange, 'emit');

      component.setSearchResults(['1', '2']);

      expect(component.componentBusyChange.emit).toHaveBeenCalledWith(true);
    });

    it('should reset page index to zero when page number is 1 and grid page index is greater than one', () => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      jest.spyOn(gridDataSource, 'reload');
      jest.spyOn(gridDataSource, 'pageIndex').mockReturnValue(2 as any);

      component.setSearchResults(['1', '2']);

      expect(gridDataSource.pageIndex).toHaveBeenCalledWith(0);
    });

    it('should display a message that no results were found when the results are empty', () => {
      component.resultsGrid = {
        dxGrid: {
          instance: {
            option: () => {},
            clearFilter: jest.fn(),
          },
        },
      } as any;
      jest.spyOn(component.resultsGrid.dxGrid.instance, 'option');

      component.setSearchResults([]);

      expect(component.resultsGrid.dxGrid.instance.option).toHaveBeenCalledWith(
        'noDataText',
        'contentSearch.defaultComponents.searchResults.noResultsText'
      );
    });

    it('should clear the grid filter when page number is 1', () => {
      component.resultsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
            clearFilter: jest.fn(),
          },
        },
      } as any;
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      jest.spyOn(gridDataSource, 'reload');
      jest.spyOn(gridDataSource, 'pageIndex').mockReturnValue(0 as any);

      component.setPagedSearchResults([{ id: '1' }], 1, 1);

      expect(component.resultsGrid.dxGrid.instance.clearFilter).toHaveBeenCalled();
    });

    it('should not clear the grid filter when page number is not 1', () => {
      component.resultsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
            clearFilter: jest.fn(),
          },
        },
      } as any;
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      jest.spyOn(gridDataSource, 'reload');
      jest.spyOn(gridDataSource, 'pageIndex').mockReturnValue(1 as any);

      component.setPagedSearchResults([{ id: '1' }], 2, 2);

      expect(component.resultsGrid.dxGrid.instance.clearFilter).not.toHaveBeenCalled();
    });
  });

  describe('Expanded Row Details', () => {
    describe('SetDetails', () => {
      it('should update details lookup when search result details are available', () => {
        const config = { columns: [], detailColumns: [] } as any;
        component.config = config;
        fixture.detectChanges();

        // First, populate the cache by calling getDetailsForItem
        const signal1 = component.getDetailsForItem('item-1');
        const signal2 = component.getDetailsForItem('item-2');

        expect(signal1()).toEqual([]);
        expect(signal2()).toEqual([]);

        // Now call setDetails with new data
        const detailsData = [
          { id: 'item-1', items: [{ name: 'detail 1' }, { name: 'detail 2' }] },
          { id: 'item-2', items: [{ name: 'detail 3' }] },
        ];

        component.setDetails(detailsData);

        // Verify the signals were updated
        expect(signal1()).toEqual([{ name: 'detail 1' }, { name: 'detail 2' }]);
        expect(signal2()).toEqual([{ name: 'detail 3' }]);
      });

      it('should not update signal if the items data has not changed', () => {
        const config = { columns: [], detailColumns: [] } as any;
        component.config = config;
        fixture.detectChanges();

        const signal1 = component.getDetailsForItem('item-1');
        const items = [{ name: 'detail 1' }];

        // Set initial data
        component.setDetails([{ id: 'item-1', items }]);
        expect(signal1()).toBe(items);

        // Call setDetails again with the same data reference
        component.setDetails([{ id: 'item-1', items }]);

        // Signal should not be updated since the reference is the same
        expect(signal1()).toEqual(items);
      });

      it('should update signal if items data reference changes', () => {
        const config = { columns: [], detailColumns: [] } as any;
        component.config = config;
        fixture.detectChanges();

        // Initialize signal with empty data
        const signal1 = component.getDetailsForItem('item-1');

        // Call setDetails with new array reference
        const items2 = [{ name: 'detail 1' }];
        component.setDetails([{ id: 'item-1', items: items2 }]);

        // Signal should be updated since the reference changed
        expect(signal1()).toEqual(items2);
      });

      it('should handle empty details array', () => {
        const config = { columns: [], detailColumns: [] } as any;
        component.config = config;
        fixture.detectChanges();

        const signal1 = component.getDetailsForItem('item-1');
        component.setDetails([{ id: 'item-1', items: [{ name: 'detail 1' }] }]);

        expect(signal1()).toEqual([{ name: 'detail 1' }]);

        // Call with empty array
        component.setDetails([]);

        // Signal should remain unchanged
        expect(signal1()).toEqual([{ name: 'detail 1' }]);
      });

      it('should set details spinner visibility on false', () => {
        const config = { columns: [], detailColumns: [] } as any;
        component.config = config;
        fixture.detectChanges();
        component.setDetails([]);

        expect(component.detailsSpinnerVisible).toBeFalse();
      });
    });

    describe('onRowExpanded', () => {
      it('should emit detailsExpanded event with the expanded row id', () => {
        jest.spyOn(component.detailsExpanded, 'emit');

        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        grid.gridOptions.onRowExpanded({ key: 'id' } as any);

        expect(component.detailsExpanded.emit).toHaveBeenCalledWith('id');
      });
    });

    describe('getDetailsForItem', () => {
      it('should return a signal for the details of the specified item', () => {
        const config = { columns: [], detailColumns: [] } as any;
        component.config = config;
        fixture.detectChanges();

        const signal = component.getDetailsForItem('item-1');
        expect(signal()).toEqual([]);
      });

      it('should return the same signal for the details of the specified item when called multiple times', () => {
        const config = { columns: [], detailColumns: [] } as any;
        component.config = config;
        fixture.detectChanges();

        const signal1 = component.getDetailsForItem('item-1');
        const signal2 = component.getDetailsForItem('item-1');
        expect(signal1).toEqual(signal2);
      });

      it('should set details spinner visibility on true when details for an item was not already loaded', () => {
        const config = { columns: [], detailColumns: [] } as any;
        component.config = config;
        fixture.detectChanges();
        component.getDetailsForItem('item-1');

        expect(component.detailsSpinnerVisible).toBeTrue();
      });

      it('should not set details spinner visibility on true when details for an item was already loaded', () => {
        const config = { columns: [], detailColumns: [] } as any;
        component.config = config;
        fixture.detectChanges();
        component.getDetailsForItem('item-1');
        component.setDetails([{ id: 'item-1', items: [{ name: 'detail 1' }] }]);

        component.getDetailsForItem('item-1');

        expect(component.detailsSpinnerVisible).toBeFalse();
      });
    });

    describe('onRowPrepared', () => {
      it('should remove the expand/collapse icon for rows that are not expandable', () => {
        const rowElement = document.createElement('div');
        rowElement.classList.add('dx-command-expand');
        rowElement.append(document.createElement('div'));

        const event = {
          rowType: 'data',
          data: { hasDetails: false },
          rowElement: rowElement,
        };

        jest.spyOn(event.rowElement, 'querySelector').mockReturnValue(rowElement);
        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        grid.gridOptions.onRowPrepared(event as any);

        expect(event.rowElement.querySelector).toHaveBeenCalledWith('.dx-command-expand');
      });

      it('should show the expand/collapse icon for rows that are expandable', () => {
        const rowElement = document.createElement('div');
        rowElement.classList.add('dx-command-expand');
        rowElement.append(document.createElement('div'));

        const event = {
          rowType: 'data',
          data: { hasDetails: true },
          rowElement: rowElement,
        };

        jest.spyOn(event.rowElement, 'querySelector').mockReturnValue(rowElement);
        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        grid.gridOptions.onRowPrepared(event as any);

        expect(event.rowElement.querySelector).not.toHaveBeenCalled();
      });
    });
  });

  describe('Clear Search Results', () => {
    beforeEach(() => {
      component.resultsGrid = {
        dxGrid: {
          instance: {
            option: () => {},
            clearFilter: jest.fn(),
          },
        },
      } as any;
    });
    it('should not display a message that no results were found when results are cleared', () => {
      jest.spyOn(component.resultsGrid.dxGrid.instance, 'option');

      component.clearSearchResults();

      expect(component.resultsGrid.dxGrid.instance.option).toHaveBeenCalledWith('noDataText', '');
    });

    it('should clear the grid filter when results are cleared', () => {
      component.resultsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
            clearFilter: jest.fn(),
          },
        },
      } as any;

      jest.spyOn(component.resultsGrid.dxGrid.instance, 'clearFilter');

      component.clearSearchResults();

      expect(component.resultsGrid.dxGrid.instance.clearFilter).toHaveBeenCalled();
    });

    it('should clear the current page index', () => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      jest.spyOn(gridDataSource, 'reload');
      jest.spyOn(gridDataSource, 'pageIndex').mockReturnValue(2 as any);

      component.clearSearchResults();

      expect(gridDataSource.pageIndex).toHaveBeenCalledWith(0);
    });

    it('should update the grid to show as empty', fakeAsync(() => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      component.setSearchResults([{ id: '1' }]); // load some data
      tick(100);

      component.clearSearchResults();

      expect(gridDataSource.items()).toEqual([]);
    }));
  });

  describe('Grid Datasource', () => {
    it('should emit page changed event when current page and page to load is different and grid is loaded', fakeAsync(() => {
      const fixture = TestBed.createComponent(ResultsGridComponent);
      const component = fixture.componentInstance;
      component.showBeginYourSearchImage = false;
      component.pageSize = 1;
      component.config = {
        gridOptions: createGridOptions({
          columns: [{ dataField: 'cell-value-a' }, { dataField: 'cell-value-b', visible: false }],
        }),
      };
      fixture.detectChanges();
      component.resultsGrid = {
        dxGrid: {
          pager: {
            visible: false,
          },
          instance: {
            option: jest.fn(),
            clearFilter: jest.fn(),
          },
        },
      } as any;
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      gridDataSource.pageSize(1);
      jest.spyOn(gridDataSource, 'isLoaded').mockReturnValue(true);
      component.setSearchResults([
        { 'cell-value-a': 'cell-value-a', 'cell-value-b': 'cell-value-b' },
        { 'cell-value-a': 'cell-value-a-1', 'cell-value-b': 'cell-value-b-1' },
        { 'cell-value-a': 'cell-value-a-2', 'cell-value-b': 'cell-value-b-2' },
      ]);
      jest.spyOn(component.pageChanged, 'emit');

      gridDataSource.pageIndex(1);
      gridDataSource.load();
      tick(100);

      expect(component.pageChanged.emit).toHaveBeenCalledWith({ pageNumber: 2, pageSize: 1 });
    }));

    it('should call replaceNoDataElement and display warning message when contentReady$ and unableLoadData$ are true', fakeAsync(() => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      component.resultsGrid = {
        dxGrid: {
          instance: {},
        },
      } as any;
      component.showDataLoadError = true;

      fixture.detectChanges();

      const mepGridHelperServiceSpy = jest.spyOn(mepGridHelperService, 'replaceNoDataElement');
      jest.spyOn(Promise, 'reject');

      gridDataSource.load().then((data) => {
        component.gridContentReady({});
      });
      tick(100);

      expect(mepGridHelperServiceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should not call replaceNoDataElement when contentReady$ and unableLoadData$ are not true', fakeAsync(() => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      component.resultsGrid = {
        dxGrid: {
          instance: {},
        },
      } as any;
      component.showDataLoadError = false;

      fixture.detectChanges();

      const mepGridHelperServiceSpy = jest.spyOn(mepGridHelperService, 'replaceNoDataElement');
      jest.spyOn(Promise, 'resolve');

      gridDataSource.load().then((data) => {
        component.gridContentReady({});
      });
      tick(100);

      expect(mepGridHelperServiceSpy).toHaveBeenCalledTimes(0);
    }));

    it('should reject the Promise when loading data failed and set grid items to empty', fakeAsync(() => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      component.resultsGrid = {
        dxGrid: {
          instance: {},
        },
      } as any;
      component.showDataLoadError = true;

      fixture.detectChanges();

      jest.spyOn(Promise, 'reject');

      let resultData;
      gridDataSource.load().then((data) => (resultData = data));
      tick(100);

      expect(resultData).toEqual([]);
    }));
  });

  describe('onResultFiltersApplied', () => {
    it('should emit the resultFiltersApplied event with the filter categories', () => {
      jest.spyOn(component.resultFiltersApplied, 'emit');

      const filterCategories = [
        { filterKey: '1', filterTitle: 'Category 1', filterItems: [] },
        { filterKey: '2', filterTitle: 'Category 2', filterItems: [] },
      ];

      component.onResultFiltersApplied(filterCategories);

      expect(component.resultFiltersApplied.emit).toHaveBeenCalledWith(filterCategories);
    });
  });

  describe('onCellPrepared', () => {
    it('should enable custom filter panel when column has customFilterKey and set the current filter category', () => {
      component.enableCustomFilterPanel = false;
      const event = {
        rowType: 'header',
        column: { customFilterKey: 'testKey' },
        cellElement: {
          querySelector: jest.fn().mockReturnValue({}),
        },
      };

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      grid.gridOptions.onCellPrepared(<any>event);

      expect(component.enableCustomFilterPanel).toBe(true);
    });

    it('should not enable custom filter panel when column does not have customFilterKey', () => {
      component.enableCustomFilterPanel = false;
      const event = {
        rowType: 'header',
        column: {},
        cellElement: {
          querySelector: jest.fn(),
        },
      };

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      grid.gridOptions.onCellPrepared(<any>event);

      expect(component.enableCustomFilterPanel).toBe(false);
    });

    it('should not enable custom filter panel when row type is not header', () => {
      component.enableCustomFilterPanel = false;
      const event = {
        rowType: 'data',
        column: { customFilterKey: 'testKey' },
        cellElement: {
          querySelector: jest.fn(),
        },
      };

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      grid.gridOptions.onCellPrepared(<any>event);

      expect(component.enableCustomFilterPanel).toBe(false);
    });

    it('should replace header filter element with a clone and attach click event listener', fakeAsync(() => {
      const mockHeaderFilter = document.createElement('div');
      const mockParent = document.createElement('div');
      mockParent.appendChild(mockHeaderFilter);

      const event = {
        rowType: 'header',
        column: { customFilterKey: 'testKey' },
        cellElement: {
          querySelector: jest.fn().mockReturnValue(mockHeaderFilter),
        },
      };

      const replaceChildSpy = jest.spyOn(mockParent, 'replaceChild');
      const cloneNodeSpy = jest.spyOn(mockHeaderFilter, 'cloneNode');
      const addEventListenerSpy = jest.spyOn(HTMLElement.prototype, 'addEventListener');

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      grid.gridOptions.onCellPrepared(<any>event);

      tick(1);

      expect(event.cellElement.querySelector).toHaveBeenCalledWith('.dx-header-filter');
      expect(cloneNodeSpy).toHaveBeenCalledWith(true);
      expect(replaceChildSpy).toHaveBeenCalled();
      expect(addEventListenerSpy).toHaveBeenCalledWith('click', expect.any(Function));
    }));

    it('should toggle filter panel and set position and set the current filter category when the filter element is clicked', fakeAsync(() => {
      const mockHeaderFilter = document.createElement('div');
      const mockParent = document.createElement('div');
      mockParent.appendChild(mockHeaderFilter);

      const event = {
        rowType: 'header',
        column: { customFilterKey: 'testKey' },
        cellElement: {
          querySelector: jest.fn().mockReturnValue(mockHeaderFilter),
        },
      };

      const filterCategories = [
        { filterKey: 'testKey', filterTitle: 'Category 1', filterItems: [] },
        { filterKey: '2', filterTitle: 'Category 2', filterItems: [] },
      ];

      component.filterCategories = filterCategories;

      // Setup to capture the click handler
      let clickHandler;
      jest.spyOn(HTMLElement.prototype, 'addEventListener').mockImplementation((_type, handler) => {
        clickHandler = handler;
      });

      component.showFilterPanel = false;
      component.filterKey = '';

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      grid.gridOptions.onCellPrepared(<any>event);

      tick(1);

      // Simulate click event
      const mockClickEvent = {
        target: mockHeaderFilter,
        stopPropagation: jest.fn(),
      };

      clickHandler(mockClickEvent);
      tick(1);

      expect(component.showFilterPanel).toBe(true);
      expect(component.filterKey).toBe('testKey');
      expect(component.filterPanelPosition).toEqual({
        of: mockClickEvent.target,
        offset: { x: -110, y: 148 },
        collision: 'fit',
      });
      expect(mockClickEvent.stopPropagation).toHaveBeenCalled();
      expect(component.currentFilterCategory).toEqual(filterCategories[0]);
    }));

    it('should add filter indicator element when filter items are selected', fakeAsync(() => {
      const mockHeaderFilter = document.createElement('div');
      const mockParent = document.createElement('div');
      mockParent.appendChild(mockHeaderFilter);
      const renderer = TestBed.inject(Renderer2);

      const event = {
        rowType: 'header',
        column: { customFilterKey: 'testKey' },
        cellElement: {
          querySelector: jest.fn().mockReturnValue(mockHeaderFilter),
        },
      };

      const filterCategories = [
        {
          filterKey: 'testKey',
          filterTitle: 'Category 1',
          filterItems: [
            { id: '1', name: 'Item 1', isSelected: true },
            { id: '2', name: 'Item 2', isSelected: false },
          ],
        },
        { filterKey: '2', filterTitle: 'Category 2', filterItems: [] },
      ];

      // Spy on renderer methods
      const createElementSpy = jest.spyOn(renderer, 'createElement').mockReturnValue(document.createElement('div'));
      const appendChildSpy = jest.spyOn(renderer, 'appendChild');

      // Setup to capture querySelector results for filter-indicator
      jest.spyOn(mockParent, 'querySelector').mockImplementation((selector) => {
        if (selector === '.filter-indicator') {
          return null; // No existing indicator
        }
        return null;
      });

      component.filterCategories = filterCategories;

      jest.spyOn(component, 'addFilterIndicatorElement');
      component.onCellPrepared(<any>event);

      tick(1);

      // Trigger the filterCategoriesSubject subscription
      component.filterCategories = [...filterCategories];
      fixture.detectChanges();

      tick(1);

      expect(component.addFilterIndicatorElement).toHaveBeenCalled();
    }));

    it('should not add filter indicator element when no filter items are selected', fakeAsync(() => {
      const mockHeaderFilter = document.createElement('div');
      const mockParent = document.createElement('div');
      mockParent.appendChild(mockHeaderFilter);
      const renderer = TestBed.inject(Renderer2);

      const event = {
        rowType: 'header',
        column: { customFilterKey: 'testKey' },
        cellElement: {
          querySelector: jest.fn().mockReturnValue(mockHeaderFilter),
        },
      };

      const filterCategories = [
        {
          filterKey: 'testKey',
          filterTitle: 'Category 1',
          filterItems: [
            { id: '1', name: 'Item 1', isSelected: false },
            { id: '2', name: 'Item 2', isSelected: false },
          ],
        },
      ];

      // Spy on renderer methods
      const createElementSpy = jest.spyOn(renderer, 'createElement');
      const appendChildSpy = jest.spyOn(renderer, 'appendChild');

      // Setup to capture querySelector results for filter-indicator
      jest.spyOn(mockParent, 'querySelector').mockImplementation((selector) => {
        return null;
      });

      component.filterCategories = filterCategories;

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      grid.gridOptions.onCellPrepared(<any>event);

      tick(1);

      // Trigger the filterCategoriesSubject subscription
      component.filterCategories = [...filterCategories];

      tick(1);

      expect(createElementSpy).not.toHaveBeenCalled();
      expect(appendChildSpy).not.toHaveBeenCalled();
    }));

    it('should remove existing filter indicator when no longer required', fakeAsync(() => {
      const mockHeaderFilter = document.createElement('div');
      const mockIndicator = document.createElement('div');
      mockIndicator.classList.add('filter-indicator');
      const mockParent = document.createElement('div');

      mockParent.appendChild(mockHeaderFilter);
      mockParent.appendChild(mockIndicator);

      const event = {
        rowType: 'header',
        column: { customFilterKey: 'testKey' },
        cellElement: {
          querySelector: jest.fn().mockReturnValue(mockHeaderFilter),
        },
      };

      const filterCategories = [
        {
          filterKey: 'testKey',
          filterTitle: 'Category 1',
          filterItems: [
            { id: '1', name: 'Item 1', isSelected: false },
            { id: '2', name: 'Item 2', isSelected: false },
          ],
        },
      ];

      // Setup the mock for querySelector
      jest.spyOn(mockParent, 'querySelector').mockImplementation((selector) => {
        if (selector === '.filter-indicator') {
          return mockIndicator;
        }
        return null;
      });

      // Spy on the remove method
      const removeSpy = jest.spyOn(mockIndicator, 'remove');

      component.filterCategories = filterCategories;

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      grid.gridOptions.onCellPrepared(<any>event);

      tick(1);

      // Trigger the filterCategoriesSubject subscription
      component.filterCategories = [...filterCategories];

      tick(1);

      expect(removeSpy).toHaveBeenCalled();
    }));

    it('should attach click event listener to the filter indicator element', fakeAsync(() => {
      const mockHeaderFilter = document.createElement('div');
      const mockParent = document.createElement('div');
      mockParent.appendChild(mockHeaderFilter);
      const renderer = TestBed.inject(Renderer2);

      const event = {
        rowType: 'header',
        column: { customFilterKey: 'testKey' },
        cellElement: {
          querySelector: jest.fn().mockReturnValue(mockHeaderFilter),
        },
      };

      const filterCategories = [
        {
          filterKey: 'testKey',
          filterTitle: 'Category 1',
          filterItems: [
            { id: '1', name: 'Item 1', isSelected: true },
            { id: '2', name: 'Item 2', isSelected: false },
          ],
        },
      ];

      // Mock the createElement to return a div we can spy on
      const mockIndicator = document.createElement('div');
      // Setup to capture the click handler
      let clickHandler;
      jest.spyOn(HTMLElement.prototype, 'addEventListener').mockImplementation((_type, handler) => {
        clickHandler = handler;
      });

      jest.spyOn(renderer, 'createElement').mockReturnValue(mockIndicator);

      component.filterCategories = filterCategories;

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      grid.gridOptions.onCellPrepared(<any>event);

      tick(1);

      // Trigger the filterCategoriesSubject subscription
      component.filterCategories = [...filterCategories];
      jest.spyOn(component, 'onFilterIconClicked');
      tick(1);

      // Simulate click event
      const mockClickEvent = {
        target: mockHeaderFilter,
        stopPropagation: jest.fn(),
      };

      clickHandler(mockClickEvent);
      tick(1);
      expect(component.onFilterIconClicked).toHaveBeenCalled();
      expect(mockClickEvent.stopPropagation).toHaveBeenCalled();
    }));
  });

  describe('clearSearchResults', () => {
    beforeEach(() => {
      component.resultsGrid = {
        dxGrid: {
          instance: {
            option: () => {},
            clearFilter: jest.fn(),
          },
        },
      } as any;
    });
    it('should not display a message that no results were found when results are cleared', () => {
      jest.spyOn(component.resultsGrid.dxGrid.instance, 'option');

      component.clearSearchResults();

      expect(component.resultsGrid.dxGrid.instance.option).toHaveBeenCalledWith('noDataText', '');
    });

    it('should clear the grid filter when results are cleared', () => {
      component.resultsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
            clearFilter: jest.fn(),
          },
        },
      } as any;

      jest.spyOn(component.resultsGrid.dxGrid.instance, 'clearFilter');

      component.clearSearchResults();

      expect(component.resultsGrid.dxGrid.instance.clearFilter).toHaveBeenCalled();
    });

    it('should clear the current page index', () => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      jest.spyOn(gridDataSource, 'reload');
      jest.spyOn(gridDataSource, 'pageIndex').mockReturnValue(2 as any);

      component.clearSearchResults();

      expect(gridDataSource.pageIndex).toHaveBeenCalledWith(0);
    });

    it('should update the grid to show as empty', fakeAsync(() => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      component.setSearchResults([{ id: '1' }]); // load some data
      tick(100);

      component.clearSearchResults();

      expect(gridDataSource.items()).toEqual([]);
    }));
  });

  describe('Grid Datasource', () => {
    it('should emit page changed event when current page and page to load is different and grid is loaded', fakeAsync(() => {
      const fixture = TestBed.createComponent(ResultsGridComponent);
      const component = fixture.componentInstance;
      component.showBeginYourSearchImage = false;
      component.pageSize = 1;
      component.config = {
        gridOptions: createGridOptions({
          columns: [{ dataField: 'cell-value-a' }, { dataField: 'cell-value-b', visible: false }],
        }),
      };
      fixture.detectChanges();
      component.resultsGrid = {
        dxGrid: {
          pager: {
            visible: false,
          },
          instance: {
            option: jest.fn(),
            clearFilter: jest.fn(),
          },
        },
      } as any;
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      gridDataSource.pageSize(1);
      jest.spyOn(gridDataSource, 'isLoaded').mockReturnValue(true);
      component.setSearchResults([
        { 'cell-value-a': 'cell-value-a', 'cell-value-b': 'cell-value-b' },
        { 'cell-value-a': 'cell-value-a-1', 'cell-value-b': 'cell-value-b-1' },
        { 'cell-value-a': 'cell-value-a-2', 'cell-value-b': 'cell-value-b-2' },
      ]);
      jest.spyOn(component.pageChanged, 'emit');

      gridDataSource.pageIndex(1);
      gridDataSource.load();
      tick(100);

      expect(component.pageChanged.emit).toHaveBeenCalledWith({ pageNumber: 2, pageSize: 1 });
    }));

    it('should call replaceNoDataElement and display warning message when contentReady$ and unableLoadData$ are true', fakeAsync(() => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      component.resultsGrid = {
        dxGrid: {
          instance: {},
        },
      } as any;
      component.showDataLoadError = true;

      fixture.detectChanges();

      const mepGridHelperServiceSpy = jest.spyOn(mepGridHelperService, 'replaceNoDataElement');
      jest.spyOn(Promise, 'reject');

      gridDataSource.load().then((data) => {
        component.gridContentReady({});
      });
      tick(100);

      expect(mepGridHelperServiceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should not call replaceNoDataElement when contentReady$ and unableLoadData$ are not true', fakeAsync(() => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      component.resultsGrid = {
        dxGrid: {
          instance: {},
        },
      } as any;
      component.showDataLoadError = false;

      fixture.detectChanges();

      const mepGridHelperServiceSpy = jest.spyOn(mepGridHelperService, 'replaceNoDataElement');
      jest.spyOn(Promise, 'resolve');

      gridDataSource.load().then((data) => {
        component.gridContentReady({});
      });
      tick(100);

      expect(mepGridHelperServiceSpy).toHaveBeenCalledTimes(0);
    }));

    it('should reject the Promise when loading data failed and set grid items to empty', fakeAsync(() => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      component.resultsGrid = {
        dxGrid: {
          instance: {},
        },
      } as any;
      component.showDataLoadError = true;

      fixture.detectChanges();

      jest.spyOn(Promise, 'reject');

      let resultData;
      gridDataSource.load().then((data) => (resultData = data));
      tick(100);

      expect(resultData).toEqual([]);
    }));
  });
});
