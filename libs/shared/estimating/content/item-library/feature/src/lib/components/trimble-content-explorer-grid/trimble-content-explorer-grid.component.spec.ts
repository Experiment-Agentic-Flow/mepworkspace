import { signal, ViewContainerRef, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { DiscoveryItem } from '@hcworkspace/shared/estimating/content/topaz/model';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { SearchInfographicComponent } from '@hcworkspace/shared/content/unified-search/ui';
import {
  TrimbleContentExplorerFacade,
  TrimbleContentExplorerHelperService,
} from '@hcworkspace/shared/estimating/content/item-library/data-access';
import { MEPGridComponent, MEPGridHelperService, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import DataSource from 'devextreme/data/data_source';
import {
  ExtendedDiscoveryItem,
  TrimbleContentListItem,
  TrimbleContentProps,
} from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { EMPTY, NEVER, Observable, of } from 'rxjs';
import { TrimbleContentExplorerGridColumnDefinition } from '../../grid-config/trimble-content-explorer-grid-column-definition';
import { TrimbleContentExplorerGridComponent } from './trimble-content-explorer-grid.component';
import { Action } from '@ngrx/store';
import { Renderer2 } from '@angular/core';

describe('TrimbleContentExplorerGridComponent', () => {
  let component: TrimbleContentExplorerGridComponent;
  let fixture: ComponentFixture<TrimbleContentExplorerGridComponent>;
  let trimbleContentExplorerGridColumnDefinition: TrimbleContentExplorerGridColumnDefinition;
  let applicationSettingsApi: ApplicationSettingsApi;
  let trimbleContentExplorerFacade: TrimbleContentExplorerFacade;
  let regionService: RegionService;
  let trimbleContentExplorerHelperService: TrimbleContentExplorerHelperService;
  let mepGridHelperService: MEPGridHelperService;
  let renderer2: Renderer2;

  beforeEach(async () => {
    trimbleContentExplorerGridColumnDefinition = MockService(TrimbleContentExplorerGridColumnDefinition, {
      getColumns(): any {
        return [{ caption: 'caption', dataField: 'dataField' }];
      },
    });
    trimbleContentExplorerGridColumnDefinition.discountMultiplier = { dataField: 'discountMultiplier' };
    trimbleContentExplorerGridColumnDefinition.netPrice = { dataField: 'netPrice' };
    trimbleContentExplorerGridColumnDefinition.customLabor = { dataField: 'customLabor' };
    trimbleContentExplorerGridColumnDefinition.laborQuantity = { dataField: 'laborQuantity' };
    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: signal('US' as Region),
    });

    renderer2 = {
      createElement: jest.fn(),
      appendChild: jest.fn(),
      removeChild: jest.fn(),
      setAttribute: jest.fn(),
      addClass: jest.fn(),
      removeClass: jest.fn(),
    } as unknown as Renderer2;

    trimbleContentExplorerFacade = MockService(TrimbleContentExplorerFacade, {
      getExtendedData: () => EMPTY,
      loadList: () => EMPTY,
      createExtendedDataItem: () => EMPTY,
      updateExtendedDataItem: () => EMPTY,
      deleteExtendedDataItem: () => EMPTY,
      resetLoadedExtendedDataSuccessfully: () => EMPTY,
      createExtendedDataItemSuccess$: NEVER,
      createExtendedDataItemFailure$: NEVER,
      deleteExtendedDataItemSuccess$: NEVER,
      deleteExtendedDataItemFailure$: NEVER,
      updateExtendedDataItemSuccess$: NEVER,
      updateExtendedDataItemFailure$: NEVER,
      extendedDataLoadedSuccessfully$: of(true),
    });
    trimbleContentExplorerFacade.extendedData$ = of([
      {
        id: '21757',
        itemProps: {
          discountMultiplier: 20,
          netPrice: 75,
          customLabor: 6,
        },
      },
      {
        id: '242756',
        itemProps: {
          discountMultiplier: 2,
          customLabor: 1,
        },
      },
    ] as TrimbleContentListItem[]);

    regionService = MockService(RegionService);
    trimbleContentExplorerHelperService = MockService(TrimbleContentExplorerHelperService, {
      extendDiscoveryItemsWithCustomProperties(
        discoveryItems: DiscoveryItem[],
        shouldRefresh: boolean
      ): Promise<ExtendedDiscoveryItem[]> {
        return Promise.resolve(
          discoveryItems.map((item) => ({
            ...(item as ExtendedDiscoveryItem),
          }))
        );
      },
    });

    mepGridHelperService = MockService(MEPGridHelperService, {
      replaceNoDataElement: () => {},
    });
    await TestBed.configureTestingModule({
      declarations: [TrimbleContentExplorerGridComponent, SearchInfographicComponent, MockComponent(MEPGridComponent)],
      imports: [
        MockModule(SharedContentUnifiedSearchFeatureModule),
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
        { provide: TRANSLOCO_SCOPE, useValue: 'itemLibrary' },
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
        { provide: TrimbleContentExplorerFacade, useValue: trimbleContentExplorerFacade },
        { provide: RegionService, useValue: regionService },
        { provide: TrimbleContentExplorerHelperService, useValue: trimbleContentExplorerHelperService },
        { provide: MEPGridHelperService, useValue: mepGridHelperService },
        { provide: Renderer2, useValue: renderer2 },
        provideZoneChangeDetection(),
      ],
    })
      .overrideProvider(TrimbleContentExplorerGridColumnDefinition, {
        useValue: trimbleContentExplorerGridColumnDefinition,
      })
      .compileComponents();

    fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
    component = fixture.componentInstance;
    component.config = { gridOptions: createGridOptions({ columns: [{}] }) };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('After initialization', () => {
    it('should display the Begin Your Search image instead of the search results ONLY up until a search has been performed', () => {
      const beginYourSearchComponent = fixture.debugElement
        .query(By.directive(SearchInfographicComponent))
        .injector.get(SearchInfographicComponent);

      expect(beginYourSearchComponent).not.toBeNull();
    });

    it('should set the Begin Your Search title txt to the title in the config if set', () => {
      component.config = component.config = <any>{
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

    it('should not wrap word of grid results', () => {
      expect(grid.gridOptions.wordWrapEnabled).toBeFalsy();
    });

    it('should allow to edit grid cell', () => {
      expect(grid.gridOptions.editing.mode).toEqual('cell');
    });

    it('should not show grid load panel', () => {
      expect(grid.gridOptions.loadPanel.enabled).toBeFalsy();
    });

    describe('Header Filter', () => {
      it('should show header filter if enableColumnFilter is true', () => {
        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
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
        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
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
        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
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
        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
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
        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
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
        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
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
        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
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
      const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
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
      const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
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

    it('should add TrimbleContentExplorerGrid columns in the right order', () => {
      const expectedColumns = [
        { dataField: 'color' },
        { dataField: 'unitPrice' },
        { dataField: 'discountMultiplier' },
        { dataField: 'netPrice' },
        { dataField: 'laborHours' },
        { dataField: 'customLabor' },
        { dataField: 'priceQuantity' },
        { dataField: 'laborQuantity' },
      ];
      const columns = [
        { dataField: 'color' },
        { dataField: 'unitPrice' },
        { dataField: 'laborHours' },
        { dataField: 'priceQuantity' },
      ];
      const trimbleContentExplorerGridColumns = [
        { dataField: 'discountMultiplier' },
        { dataField: 'netPrice' },
        { dataField: 'customLabor' },
        { dataField: 'laborQuantity' },
      ];
      const spy = jest
        .spyOn(trimbleContentExplorerGridColumnDefinition, 'getColumns')
        .mockReturnValue(trimbleContentExplorerGridColumns);

      const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
      const component = fixture.componentInstance;
      component.config = {
        gridOptions: createGridOptions({
          columns: columns,
        }),
      };
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      grid.gridOptions.columns.forEach((column, index) => {
        expect(column.dataField).toEqual(expectedColumns[index].dataField);
      });
      expect(spy).toHaveBeenCalled();
    });

    it('should not add a TrimbleContentExplorerGrid column if the index of the previous column is not found', () => {
      const expectedColumns = [
        { dataField: 'color' },
        { dataField: 'laborHours' },
        { dataField: 'customLabor' },
        { dataField: 'priceQuantity' },
        { dataField: 'laborQuantity' },
      ];
      const columns = [{ dataField: 'color' }, { dataField: 'laborHours' }, { dataField: 'priceQuantity' }];
      const trimbleContentExplorerGridColumns = [
        { dataField: 'discountMultiplier' },
        { dataField: 'netPrice' },
        { dataField: 'customLabor' },
        { dataField: 'laborQuantity' },
      ];
      const spy = jest
        .spyOn(trimbleContentExplorerGridColumnDefinition, 'getColumns')
        .mockReturnValue(trimbleContentExplorerGridColumns);

      const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
      const component = fixture.componentInstance;
      component.config = {
        gridOptions: createGridOptions({
          columns: columns,
        }),
      };
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      grid.gridOptions.columns.forEach((column, index) => {
        expect(column.dataField).toEqual(expectedColumns[index].dataField);
      });
      expect(spy).toHaveBeenCalled();
    });

    it('should not add anything if no TrimbleContentExplorerGrid column to be inserted is found', () => {
      const expectedColumns = [
        { dataField: 'color' },
        { dataField: 'unitPrice' },
        { dataField: 'discountMultiplier' },
        { dataField: 'netPrice' },
        { dataField: 'laborHours' },
        { dataField: 'priceQuantity' },
        { dataField: 'laborQuantity' },
      ];
      const columns = [
        { dataField: 'color' },
        { dataField: 'unitPrice' },
        { dataField: 'laborHours' },
        { dataField: 'priceQuantity' },
      ];
      const trimbleContentExplorerGridColumns = [
        { dataField: 'discountMultiplier' },
        { dataField: 'netPrice' },
        { dataField: 'laborQuantity' },
      ];
      const spy = jest
        .spyOn(trimbleContentExplorerGridColumnDefinition, 'getColumns')
        .mockReturnValue(trimbleContentExplorerGridColumns);

      const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
      const component = fixture.componentInstance;
      component.config = {
        gridOptions: createGridOptions({
          columns: columns,
        }),
      };
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      grid.gridOptions.columns.forEach((column, index) => {
        expect(column.dataField).toEqual(expectedColumns[index].dataField);
      });
      expect(spy).toHaveBeenCalled();
    });

    it('should update labor column caption if it exist', () => {
      const columns = [{ dataField: 'laborHours', caption: 'test' }];
      const expectedTranslation = 'update';
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((arg) => {
        if (arg === 'itemLibrary.trimbleContentExplorer.gridColumns.laborHours') {
          return 'update';
        }
      });

      const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
      const component = fixture.componentInstance;
      component.config = {
        gridOptions: createGridOptions({
          columns: columns,
        }),
      };
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(grid.gridOptions.columns[0].caption).toEqual(expectedTranslation);
    });

    it('should not update labor column caption if it does not exist', () => {
      const expectedColumns = [{ dataField: 'color' }];
      const columns = [{ dataField: 'color' }];

      const translocoService = TestBed.inject(TranslocoService);
      const spy = jest.spyOn(translocoService, 'translate');

      const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
      const component = fixture.componentInstance;
      component.config = {
        gridOptions: createGridOptions({
          columns: columns,
        }),
      };
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      grid.gridOptions.columns.forEach((column, index) => {
        expect(column.dataField).toEqual(expectedColumns[index].dataField);
      });
      expect(spy).not.toHaveBeenCalledWith('itemLibrary.trimbleContentExplorer.gridColumns.laborHours');
    });
  });

  describe('Grid Options stateStoring', () => {
    it('should be disabled when customSave is not defined', () => {
      const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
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
      const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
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

  describe('onContentReady', () => {
    it('should emit component busy false when grid content is ready', () => {
      component.showBeginYourSearchImage = false;
      const spy = jest.spyOn(component.componentBusyChange, 'emit');
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      grid.gridOptions.onContentReady({} as any);

      expect(spy).toHaveBeenCalledWith(false);
    });
  });

  describe('Set Search Results', () => {
    it('should emit component is busy when search results are available', () => {
      component.showBeginYourSearchImage = false;
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      jest.spyOn(gridDataSource, 'reload');
      jest.spyOn(component.componentBusyChange, 'emit');

      component.setSearchResults([{ id: '1' }, { id: '2' }] as DiscoveryItem[]);

      expect(component.componentBusyChange.emit).toHaveBeenCalledWith(true);
    });

    it('should emit component is busy when totalCount greater than zero', () => {
      component.showBeginYourSearchImage = false;
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      jest.spyOn(gridDataSource, 'reload');
      jest.spyOn(component.componentBusyChange, 'emit');

      component.setSearchResults([{ id: '1' }, { id: '2' }] as DiscoveryItem[]);

      expect(component.componentBusyChange.emit).toHaveBeenCalledWith(true);
    });

    it('should reset page index to zero when page number is 1 and grid page index is greater than one', () => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      jest.spyOn(gridDataSource, 'reload');
      jest.spyOn(gridDataSource, 'pageIndex').mockReturnValue(2 as any);

      component.setSearchResults([{ id: '1' }, { id: '2' }] as DiscoveryItem[]);

      expect(gridDataSource.pageIndex).toHaveBeenCalledWith(0);
    });

    it('should reload grid and reset status of loaded extended data', () => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      jest.spyOn(gridDataSource, 'reload');
      jest.spyOn(trimbleContentExplorerFacade, 'resetLoadedExtendedDataSuccessfully');

      component.setPagedSearchResults([{ id: '1' }] as DiscoveryItem[], 1, 1);

      expect(gridDataSource.reload).toHaveBeenCalled();
      expect(trimbleContentExplorerFacade.resetLoadedExtendedDataSuccessfully).toHaveBeenCalled();
    });
  });

  describe('Grid Datasource', () => {
    describe('load', () => {
      it('should emit page changed event when current page and page to load is different and grid is loaded', fakeAsync(() => {
        component.resultsGrid = {
          dxGrid: {
            pager: {
              visible: false,
            },
          },
        } as any;
        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const gridDataSource = grid.gridOptions.dataSource as DataSource;
        gridDataSource.pageSize(1);
        jest.spyOn(gridDataSource, 'isLoaded').mockReturnValue(true);
        component.setSearchResults([
          { catalogNumber: 'cell-value-a', itemDescription: 'cell-value-b' },
          { catalogNumber: 'cell-value-a-1', itemDescription: 'cell-value-b-1' },
          { catalogNumber: 'cell-value-a-2', itemDescription: 'cell-value-b-2' },
        ] as DiscoveryItem[]);
        jest.spyOn(component.pageChanged, 'emit');

        gridDataSource.pageIndex(1);
        gridDataSource.load();
        tick(100);

        expect(component.pageChanged.emit).toHaveBeenCalledWith({ pageNumber: 2, pageSize: 1 });
      }));

      it('should return no data when there are no topaz items from the result', fakeAsync(() => {
        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
        const component = fixture.componentInstance;
        component.config = {
          gridOptions: createGridOptions({
            columns: [{ dataField: 'cell-value-a' }, { dataField: 'cell-value-b', visible: false }],
          }),
        };

        fixture.detectChanges();
        component.resultsGrid = {
          dxGrid: {
            instance: {
              option: () => {},
            },
            pager: {
              visible: false,
            },
          },
        } as any;
        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const gridDataSource = grid.gridOptions.dataSource as DataSource;
        component.setSearchResults([]);

        const expectedResult = [];
        let resultData;
        gridDataSource.load().then((data) => (resultData = data));
        tick(100);

        expect(resultData).toEqual(expectedResult);
      }));

      describe('setCustomProperties', () => {
        it('should call extend discovery items with custom properties with the result of search and should refresh on true', fakeAsync(() => {
          const expectedItem = {
            id: '1',
            extendedDataId: 's1',
            discountMultiplier: 12,
            netPrice: 75,
            laborHours: 85,
            customLaborManuallyChanged: false,
            discountMultiplierManuallyChanged: false,
            netPriceManuallyChanged: true,
          } as ExtendedDiscoveryItem;

          const trimbleContentExplorerHelperServiceSpy = jest
            .spyOn(trimbleContentExplorerHelperService, 'extendDiscoveryItemsWithCustomProperties')
            .mockReturnValue(Promise.resolve([expectedItem]));

          const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
          const component = fixture.componentInstance;
          component.config = {
            gridOptions: createGridOptions({
              columns: [
                { dataField: 'id' },
                { dataField: 'unitPrice' },
                { dataField: 'discountMultiplier' },
                { dataField: 'netPrice' },
                { dataField: 'laborHours' },
                { dataField: 'customLabor' },
              ],
            }),
          };
          fixture.detectChanges();
          component.resultsGrid = {
            dxGrid: {
              pager: {
                visible: false,
              },
            },
          } as any;
          const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          const gridDataSource = grid.gridOptions.dataSource as DataSource;

          const mockSearchResults = [
            {
              id: 's1',
              unitPrice: 5,
              laborHours: 85,
            },
          ] as DiscoveryItem[];
          component.setSearchResults(mockSearchResults);

          const expectedResult = [expectedItem];
          let resultData;
          gridDataSource.load().then((data) => (resultData = data));
          tick(100);

          expect(resultData).toEqual(expectedResult);
          expect(trimbleContentExplorerHelperServiceSpy).toHaveBeenCalledWith(mockSearchResults, true);
        }));

        it('should call extend discovery items with custom properties without refresh if second search use same ids as first search', fakeAsync(() => {
          const expectedItem = {
            id: '1',
            extendedDataId: 's1',
            discountMultiplier: 12,
            netPrice: 75,
            laborHours: 85,
            customLaborManuallyChanged: false,
            discountMultiplierManuallyChanged: false,
            netPriceManuallyChanged: true,
          } as ExtendedDiscoveryItem;

          const trimbleContentExplorerHelperServiceSpy = jest
            .spyOn(trimbleContentExplorerHelperService, 'extendDiscoveryItemsWithCustomProperties')
            .mockReturnValue(Promise.resolve([expectedItem]));

          const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
          const component = fixture.componentInstance;
          component.config = {
            gridOptions: createGridOptions({
              columns: [
                { dataField: 'id' },
                { dataField: 'unitPrice' },
                { dataField: 'discountMultiplier' },
                { dataField: 'netPrice' },
                { dataField: 'laborHours' },
                { dataField: 'customLabor' },
              ],
            }),
          };
          fixture.detectChanges();
          component.resultsGrid = {
            dxGrid: {
              pager: {
                visible: false,
              },
            },
          } as any;
          const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          const gridDataSource = grid.gridOptions.dataSource as DataSource;

          const mockSearchResults = [
            {
              id: 's1',
              unitPrice: 5,
              laborHours: 85,
            },
          ] as DiscoveryItem[];
          component.setSearchResults(mockSearchResults);

          let resultData;
          gridDataSource.load().then((data) => (resultData = data));
          tick(100);

          gridDataSource.load().then((data) => (resultData = data));
          tick(100);

          expect(trimbleContentExplorerHelperServiceSpy).toHaveBeenCalledWith(mockSearchResults, false);
        }));

        it('should call extend discovery items with custom properties with should refresh on true if first time load data fail', fakeAsync(() => {
          const expectedItem = {
            id: '1',
            extendedDataId: 's1',
            discountMultiplier: 12,
            netPrice: 75,
            laborHours: 85,
            customLaborManuallyChanged: false,
            discountMultiplierManuallyChanged: false,
            netPriceManuallyChanged: true,
          } as ExtendedDiscoveryItem;

          const trimbleContentExplorerHelperServiceSpy = jest
            .spyOn(trimbleContentExplorerHelperService, 'extendDiscoveryItemsWithCustomProperties')
            .mockReturnValue(Promise.resolve([expectedItem]));

          const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
          const component = fixture.componentInstance;
          component.config = {
            gridOptions: createGridOptions({
              columns: [
                { dataField: 'id' },
                { dataField: 'unitPrice' },
                { dataField: 'discountMultiplier' },
                { dataField: 'netPrice' },
                { dataField: 'laborHours' },
                { dataField: 'customLabor' },
              ],
            }),
          };
          fixture.detectChanges();
          component.resultsGrid = {
            dxGrid: {
              pager: {
                visible: false,
              },
            },
          } as any;
          const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          const gridDataSource = grid.gridOptions.dataSource as DataSource;

          const mockSearchResults = [
            {
              id: 's1',
              unitPrice: 5,
              laborHours: 85,
            },
          ] as DiscoveryItem[];
          component.setSearchResults(mockSearchResults);

          let resultData;
          gridDataSource.load().then((data) => (resultData = data));
          tick(100);

          trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$ = of(false);

          gridDataSource.load().then((data) => (resultData = data));
          tick(100);

          expect(trimbleContentExplorerHelperServiceSpy).toHaveBeenCalledWith(mockSearchResults, true);
        }));

        it('should call replaceNoDataElement to display warning template when unableLoadData$ and contentReady$ are true', fakeAsync(() => {
          const mepGridHelperServiceSpy = jest.spyOn(mepGridHelperService, 'replaceNoDataElement');
          jest
            .spyOn(trimbleContentExplorerHelperService, 'extendDiscoveryItemsWithCustomProperties')
            .mockReturnValue(Promise.reject());

          const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
          const component = fixture.componentInstance;
          component.config = {
            gridOptions: createGridOptions({
              columns: [{ dataField: 'cell-value-a' }, { dataField: 'cell-value-b', visible: false }],
            }),
          };
          fixture.detectChanges();
          component.resultsGrid = {
            dxGrid: {
              instance: {},
            },
          } as any;
          const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          const gridDataSource = grid.gridOptions.dataSource as DataSource;

          component.setSearchResults([{ id: '1' }, { id: '2' }] as DiscoveryItem[]);

          gridDataSource.load().then((data) => component.gridContentReady({}));
          tick(100);

          expect(mepGridHelperServiceSpy).toHaveBeenCalledWith(
            component.resultsGrid.dxGrid.instance,
            expect.any(ViewContainerRef),
            component.unableLoadDataTemplate
          );
        }));

        it('should not call replaceNoDataElement to display warning template when unableLoadData$ and contentReady$ are not true', fakeAsync(() => {
          const mepGridHelperServiceSpy = jest.spyOn(mepGridHelperService, 'replaceNoDataElement');
          jest
            .spyOn(trimbleContentExplorerHelperService, 'extendDiscoveryItemsWithCustomProperties')
            .mockReturnValue(Promise.resolve([]));

          const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
          const component = fixture.componentInstance;
          component.config = {
            gridOptions: createGridOptions({
              columns: [{ dataField: 'cell-value-a' }, { dataField: 'cell-value-b', visible: false }],
            }),
          };
          fixture.detectChanges();
          component.resultsGrid = {
            dxGrid: {
              instance: {},
            },
          } as any;
          const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          const gridDataSource = grid.gridOptions.dataSource as DataSource;

          component.setSearchResults([{ id: '1' }, { id: '2' }] as DiscoveryItem[]);

          gridDataSource.load().then((data) => component.gridContentReady({}));
          tick(100);

          expect(mepGridHelperServiceSpy).toHaveBeenCalledTimes(0);
        }));

        it('should reject promise when load data fails and set items to empty', fakeAsync(() => {
          jest
            .spyOn(trimbleContentExplorerHelperService, 'extendDiscoveryItemsWithCustomProperties')
            .mockReturnValue(Promise.reject());

          const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
          const component = fixture.componentInstance;
          component.config = {
            gridOptions: createGridOptions({
              columns: [{ dataField: 'cell-value-a' }, { dataField: 'cell-value-b', visible: false }],
            }),
          };
          fixture.detectChanges();
          component.resultsGrid = {
            dxGrid: {
              instance: {},
            },
          } as any;
          const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          const gridDataSource = grid.gridOptions.dataSource as DataSource;

          component.setSearchResults([{ id: '1' }, { id: '2' }] as DiscoveryItem[]);

          let resultData;
          gridDataSource.load().then((data) => (resultData = data));
          tick(100);

          expect(resultData).toEqual([]);
        }));
      });
    });

    describe('update', () => {
      it('should create the extendedDataItem with the updated values as itemProps when the extendedItemId is not found on the element', fakeAsync(() => {
        const createSpy = jest.spyOn(trimbleContentExplorerFacade, 'createExtendedDataItem');
        const deleteSpy = jest.spyOn(trimbleContentExplorerFacade, 'deleteExtendedDataItem');
        const updateSpy = jest.spyOn(trimbleContentExplorerFacade, 'updateExtendedDataItem');

        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
        const component = fixture.componentInstance;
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
          },
        } as any;
        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const gridDataSource = grid.gridOptions.dataSource as DataSource;
        gridDataSource.items().push({ id: '1', topazId: '1', itemDescription: 'description', laborHours: 3 });

        gridDataSource.store().update('1', { customLabor: 2 });
        tick(100);

        expect(createSpy).toHaveBeenCalledWith({
          sourceIdentifier: '1',
          description: 'description',
          itemProps: { customLabor: 2 },
        });
        expect(deleteSpy).not.toHaveBeenCalled();
        expect(updateSpy).not.toHaveBeenCalled();
      }));

      it('should return promise from createExtendedDataItemSuccess when the extendedItemId is not found on the element and the extendedDataItem was successfully created with the updated values as itemProps', fakeAsync(async () => {
        jest.spyOn(trimbleContentExplorerFacade, 'createExtendedDataItem');
        trimbleContentExplorerFacade.createExtendedDataItemSuccess$ = of({ item: { id: 'idItem' } } as {
          item: TrimbleContentListItem;
        } & Action<'[Trimble Content Explorer] Create Extended Data Item Success'>);

        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
        const component = fixture.componentInstance;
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
          },
        } as any;
        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const gridDataSource = grid.gridOptions.dataSource as DataSource;
        gridDataSource.items().push({ id: 'idItem', itemDescription: 'description', laborHours: 3 });

        const createExtendedDataItemSuccessPromise = gridDataSource.store().update('idItem', { customLabor: 2 });
        tick(100);

        await expect(createExtendedDataItemSuccessPromise).resolves.toEqual({ item: { id: 'idItem' } });
      }));

      it('should return promise from createExtendedDataItemFailure when the extendedItemId is not found on the element and the extendedDataItem has NOT been successfully created', fakeAsync(async () => {
        jest.spyOn(trimbleContentExplorerFacade, 'createExtendedDataItem');
        trimbleContentExplorerFacade.createExtendedDataItemFailure$ = of({
          error: 'Error',
        }) as Observable<{ error: any } & Action<'[Trimble Content Explorer] Create Extended Data Item Failure'>>;

        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
        const component = fixture.componentInstance;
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
          },
        } as any;
        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const gridDataSource = grid.gridOptions.dataSource as DataSource;

        gridDataSource.items().push({ id: '1', extendedDataId: '12', laborHours: 2, customLabor: 4 });

        const createExtendedDataItemFailurePromise = gridDataSource.store().update('1', { customLabor: 3 });
        tick(100);

        await expect(createExtendedDataItemFailurePromise).rejects.toThrow('Failure');
      }));

      [
        { laborHours: 2, customLabor: 2 },
        { laborHours: '2', customLabor: 2 },
        { laborHours: '0.00', customLabor: 0 },
      ].forEach((testCase) => {
        it('should delete the extendedDataItem when the extendedItemId is found and the values are the same as in Topaz', fakeAsync(() => {
          const createSpy = jest.spyOn(trimbleContentExplorerFacade, 'createExtendedDataItem');
          const deleteSpy = jest.spyOn(trimbleContentExplorerFacade, 'deleteExtendedDataItem');
          const updateSpy = jest.spyOn(trimbleContentExplorerFacade, 'updateExtendedDataItem');

          const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
          const component = fixture.componentInstance;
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
            },
          } as any;
          const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          const gridDataSource = grid.gridOptions.dataSource as DataSource;
          gridDataSource.items().push({
            id: '1',
            extendedDataId: '12',
            laborHours: testCase.laborHours,
            customLabor: 4,
            discountMultiplier: 1,
          });

          gridDataSource.store().update('1', { customLabor: testCase.customLabor });
          tick(100);

          expect(deleteSpy).toHaveBeenCalledWith('12');
          expect(createSpy).not.toHaveBeenCalled();
          expect(updateSpy).not.toHaveBeenCalled();
        }));
      });

      it('should return promise from deleteExtendedDataItemSuccess when the extendedItemId is found and the values are the same and the extendedDataItem has been successfully deleted', fakeAsync(async () => {
        jest.spyOn(trimbleContentExplorerFacade, 'deleteExtendedDataItem');
        trimbleContentExplorerFacade.deleteExtendedDataItemSuccess$ = of({ itemId: '12' } as {
          itemId: string;
        } & Action<'[Trimble Content Explorer] Delete Extended Data Item Success'>);

        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
        const component = fixture.componentInstance;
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
          },
        } as any;
        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const gridDataSource = grid.gridOptions.dataSource as DataSource;
        gridDataSource.items().push({ id: '1', extendedDataId: '12', laborHours: 2, customLabor: 4 });

        const deleteExtendedDataItemSuccessPromise = gridDataSource.store().update('1', { customLabor: 2 });
        tick(100);

        await expect(deleteExtendedDataItemSuccessPromise).resolves.toEqual({ itemId: '12' });
      }));

      it('should return promise from deleteExtendedDataItemFailure extendedDataItem has NOT been successfully deleted', fakeAsync(async () => {
        jest.spyOn(trimbleContentExplorerFacade, 'deleteExtendedDataItem');
        trimbleContentExplorerFacade.deleteExtendedDataItemFailure$ = of({
          error: 'Error',
        }) as Observable<{ error: any } & Action<'[Trimble Content Explorer] Delete Extended Data Item Failure'>>;

        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
        const component = fixture.componentInstance;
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
          },
        } as any;
        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const gridDataSource = grid.gridOptions.dataSource as DataSource;

        gridDataSource.items().push({ id: '1', extendedDataId: '12', laborHours: 2, customLabor: 4 });

        const deleteExtendedDataItemFailurePromise = gridDataSource.store().update('1', { customLabor: 2 });
        tick(100);

        await expect(deleteExtendedDataItemFailurePromise).rejects.toThrow('Failure');
      }));

      it('should update the extendedDataItem customLabor when the extendedItemId is found and the values are different', fakeAsync(() => {
        const createSpy = jest.spyOn(trimbleContentExplorerFacade, 'createExtendedDataItem');
        const deleteSpy = jest.spyOn(trimbleContentExplorerFacade, 'deleteExtendedDataItem');
        const updateSpy = jest.spyOn(trimbleContentExplorerFacade, 'updateExtendedDataItem');

        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
        const component = fixture.componentInstance;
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
          },
        } as any;
        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const gridDataSource = grid.gridOptions.dataSource as DataSource;
        gridDataSource.items().push({ id: '1', extendedDataId: '12', laborHours: 2, customLabor: 4 });

        gridDataSource.store().update('1', { customLabor: 3 });
        tick(100);

        expect(updateSpy).toHaveBeenCalledWith('12', { customLabor: 3 }, {});
        expect(deleteSpy).not.toHaveBeenCalled();
        expect(createSpy).not.toHaveBeenCalled();
      }));

      it('should return promise from updateExtendedDataItemSuccess when the extendedItemId is found and the values are different and the extendedDataItem has been successfully updated', fakeAsync(async () => {
        jest.spyOn(trimbleContentExplorerFacade, 'updateExtendedDataItem');
        trimbleContentExplorerFacade.updateExtendedDataItemSuccess$ = of({
          id: '12',
          itemProps: { customLabor: 3 },
        } as {
          id: string;
          itemProps: { customLabor: number };
        } & Action<'[Trimble Content Explorer] Update Extended Data Item Success'>);

        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
        const component = fixture.componentInstance;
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
          },
        } as any;
        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const gridDataSource = grid.gridOptions.dataSource as DataSource;

        gridDataSource.items().push({ id: '1', extendedDataId: '12', laborHours: 2, customLabor: 4 });

        const updateExtendedDataItemSuccessPromise = gridDataSource.store().update('1', { customLabor: 3 });
        tick(100);

        await expect(updateExtendedDataItemSuccessPromise).resolves.toEqual({
          id: '12',
          itemProps: { customLabor: 3 },
        });
      }));

      it('should return promise from updateExtendedDataItemFailure extendedDataItem has NOT been successfully updated', fakeAsync(async () => {
        jest.spyOn(trimbleContentExplorerFacade, 'updateExtendedDataItem');
        trimbleContentExplorerFacade.updateExtendedDataItemFailure$ = of({
          error: 'Error',
        }) as Observable<{ error: any } & Action<'[Trimble Content Explorer] Update Extended Data Item Failure'>>;

        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
        const component = fixture.componentInstance;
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
          },
        } as any;
        const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        const gridDataSource = grid.gridOptions.dataSource as DataSource;

        gridDataSource.items().push({ id: '1', extendedDataId: '12', laborHours: 2, customLabor: 4 });

        const updateExtendedDataItemFailurePromise = gridDataSource.store().update('1', { customLabor: 3 });
        tick(100);

        await expect(updateExtendedDataItemFailurePromise).rejects.toThrow('Failure');
      }));

      [
        {
          customLabor: 3,
          laborHours: 2,
          value: 'different than',
          operation: 'update',
          expected: {
            updatedValues: { customLabor: 3 },
            deletedValues: {},
          },
        },
        {
          customLabor: 2,
          laborHours: 2,
          value: 'same as',
          operation: 'remove',
          expected: {
            updatedValues: null,
            deletedValues: { customLabor: 2 },
          },
        },
      ].forEach((testCase) => {
        it(`should ${testCase.operation} the customLabor in extendedDataItem itemProps if the update value is ${testCase.value} in Topaz`, fakeAsync(() => {
          const updateSpy = jest.spyOn(trimbleContentExplorerFacade, 'updateExtendedDataItem');
          const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
          const component = fixture.componentInstance;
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
            },
          } as any;
          const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          const gridDataSource = grid.gridOptions.dataSource as DataSource;
          gridDataSource
            .items()
            .push({ id: '1', extendedDataId: '12', laborHours: testCase.laborHours, discountMultiplier: 2 });

          const values = { customLabor: testCase.customLabor } as TrimbleContentProps;
          gridDataSource.store().update('1', values);
          tick(100);
          expect(values.customLabor).toEqual(testCase.customLabor);
          expect(updateSpy).toHaveBeenCalledWith(
            '12',
            testCase.expected.updatedValues,
            testCase.expected.deletedValues
          );
        }));
      });

      [
        {
          item: {
            id: '1',
            extendedDataId: '12',
            unitPrice: 3,
            discountMultiplier: 2,
            discountMultiplierManuallyChanged: true,
          },
          netPrice: 4,
          value: 'different than',
          operation: 'delete discountMultiplier and update',
          hasDifferentDiscountMultiplier: 'has',
          expected: {
            updatedValues: { netPrice: 4 },
            deletedValues: { discountMultiplier: 2 },
          },
        },
        {
          item: {
            id: '1',
            extendedDataId: '12',
            unitPrice: 3,
            discountMultiplier: 1,
            discountMultiplierManuallyChanged: false,
          },
          netPrice: 4,
          value: 'different than',
          operation: 'delete discountMultiplier and update',
          hasDifferentDiscountMultiplier: 'does not have',
          expected: {
            updatedValues: { netPrice: 4 },
            deletedValues: {},
          },
        },
        {
          item: {
            id: '1',
            extendedDataId: '12',
            unitPrice: 3,
            discountMultiplier: 1,
            customLabor: 4,
            discountMultiplierManuallyChanged: false,
          },
          netPrice: 3,
          value: 'same as',
          operation: 'delete discountMultiplier and',
          hasDifferentDiscountMultiplier: 'does not have',
          expected: {
            updatedValues: null,
            deletedValues: { netPrice: 3 },
          },
        },
      ].forEach((testCase) => {
        it(`should ${testCase.operation} the netPrice in extendedDataItem itemProps if the update value is ${testCase.value} in Topaz and the item ${testCase.hasDifferentDiscountMultiplier} different discountMultiplier than in Topaz`, fakeAsync(() => {
          const updateSpy = jest.spyOn(trimbleContentExplorerFacade, 'updateExtendedDataItem');
          const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
          const component = fixture.componentInstance;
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
            },
          } as any;
          const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          const gridDataSource = grid.gridOptions.dataSource as DataSource;
          gridDataSource.items().push(testCase.item);

          const values = { netPrice: testCase.netPrice } as TrimbleContentProps;
          gridDataSource.store().update('1', values);
          tick(100);
          expect(values.netPrice).toEqual(testCase.netPrice);
          expect(updateSpy).toHaveBeenCalledWith(
            '12',
            testCase.expected.updatedValues,
            testCase.expected.deletedValues
          );
        }));
      });
      [
        {
          item: {
            id: '1',
            extendedDataId: '12',
            unitPrice: 3,
            netPrice: 2,
            discountMultiplier: 1,
            netPriceManuallyChanged: true,
          },
          discountMultiplier: 4,
          value: 'different than',
          operation: 'delete previously set netPrice and update',
          netPrice: 'has',
          expected: {
            updatedValues: { discountMultiplier: 4 },
            deletedValues: { netPrice: 2 },
          },
        },
        {
          item: { id: '1', extendedDataId: '12', unitPrice: 3, discountMultiplier: 1, netPriceManuallyChanged: false },
          discountMultiplier: 4,
          value: 'different than',
          operation: 'update',
          netPrice: 'does not have',
          expected: {
            updatedValues: { discountMultiplier: 4 },
            deletedValues: { netPrice: undefined },
          },
        },
        {
          item: {
            id: '1',
            extendedDataId: '12',
            unitPrice: 3,
            netPrice: 6,
            discountMultiplier: 1,
            customLabor: 4,
            netPriceManuallyChanged: true,
          },
          discountMultiplier: 1,
          value: 'same as',
          operation: 'delete previously set netPrice and',
          netPrice: 'has',
          expected: {
            updatedValues: null,
            deletedValues: { discountMultiplier: 1, netPrice: 6 },
          },
        },
        {
          item: {
            id: '1',
            extendedDataId: '12',
            unitPrice: 3,
            discountMultiplier: 1,
            customLabor: 4,
            netPriceManuallyChanged: false,
          },
          discountMultiplier: 1,
          value: 'same as',
          operation: 'delete',
          netPrice: 'does not have',
          expected: {
            updatedValues: null,
            deletedValues: { discountMultiplier: 1 },
          },
        },
      ].forEach((testCase) => {
        it(`should ${testCase.operation} the discountMultiplier in extendedDataItem itemProps if the update value is ${testCase.value} in Topaz and the item ${testCase.netPrice} previously set netPrice`, fakeAsync(() => {
          const updateSpy = jest.spyOn(trimbleContentExplorerFacade, 'updateExtendedDataItem');
          const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
          const component = fixture.componentInstance;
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
            },
          } as any;
          const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          const gridDataSource = grid.gridOptions.dataSource as DataSource;
          gridDataSource.items().push(testCase.item);

          const values = { discountMultiplier: testCase.discountMultiplier } as TrimbleContentProps;
          gridDataSource.store().update('1', values);
          tick(100);
          expect(values.discountMultiplier).toEqual(testCase.discountMultiplier);
          expect(updateSpy).toHaveBeenCalledWith(
            '12',
            testCase.expected.updatedValues,
            testCase.expected.deletedValues
          );
        }));
      });

      [
        {
          customLabor: null,
        } as TrimbleContentProps,
        {
          customLabor: undefined,
        } as TrimbleContentProps,
        {
          netPrice: null,
        } as TrimbleContentProps,
        {
          netPrice: undefined,
        } as TrimbleContentProps,
        {
          discountMultiplier: null,
        } as TrimbleContentProps,
        {
          discountMultiplier: undefined,
        } as TrimbleContentProps,
      ].forEach((testCase) => {
        it(`should not update properties when the update value is null or undefined`, fakeAsync(() => {
          const updateSpy = jest.spyOn(trimbleContentExplorerFacade, 'updateExtendedDataItem');
          const gridDataItem = { id: '1', extendedDataId: '12', laborHours: 2, customLabor: 4, discountMultiplier: 1 };

          const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
          const component = fixture.componentInstance;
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
            },
          } as any;
          const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
          const gridDataSource = grid.gridOptions.dataSource as DataSource;
          gridDataSource.items().push(gridDataItem);

          gridDataSource.store().update('1', testCase);
          tick(100);

          expect(updateSpy).not.toHaveBeenCalled();
          expect(gridDataSource.items()).toEqual([gridDataItem]);
        }));
      });
    });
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
    it('should enable custom filter panel when column has customFilterKey', () => {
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

      // Setup to capture the click handler
      let clickHandler;
      jest.spyOn(HTMLElement.prototype, 'addEventListener').mockImplementation((_type, handler) => {
        clickHandler = handler;
      });

      component.showFilterPanel = false;
      component.filterKey = '';
      component.filterCategories = filterCategories;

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
      expect(component.currentFilterCategory).toEqual(filterCategories[0]);
      expect(component.filterPanelPosition).toEqual({
        of: mockClickEvent.target,
        offset: { x: -110, y: 148 },
        collision: 'fit',
      });
      expect(mockClickEvent.stopPropagation).toHaveBeenCalled();
    }));
  });

  [
    { region: 'UK', expected: '£' },
    { region: 'US', expected: '$' },
    { region: 'CA', expected: '$' },
  ].forEach((testCase) => {
    it(`should set currency symbol ${testCase.expected} on data source when region is  ${testCase.region}`, () => {
      const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
      const component = fixture.componentInstance;

      jest.spyOn(applicationSettingsApi, 'region').mockReturnValue(testCase.region as Region);
      jest.spyOn(regionService, 'getCurrencySymbolBasedOnRegion').mockReturnValue(testCase.expected);

      component.config = {
        gridOptions: createGridOptions({
          columns: [{ dataField: 'cell-value-a' }, { dataField: 'cell-value-b', visible: false }],
        }),
      };

      fixture.detectChanges();

      expect(regionService.getCurrencySymbolBasedOnRegion).toHaveBeenCalledWith(testCase.region);
      expect(component.gridOptions.currencySymbol).toEqual(testCase.expected);
    });
  });

  describe('Clear Search Results', () => {
    beforeEach(() => {
      component.resultsGrid = {
        dxGrid: {
          instance: {
            option: () => {},
          },
        },
      } as any;
    });
    it('should not display a message that no results were found when results are cleared', () => {
      jest.spyOn(component.resultsGrid.dxGrid.instance, 'option');

      component.clearSearchResults();

      expect(component.resultsGrid.dxGrid.instance.option).toHaveBeenCalledWith('noDataText', '');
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
      component.setSearchResults([{ id: '1' } as any]); // load some data
      tick(100);

      component.clearSearchResults();

      expect(gridDataSource.items()).toEqual([]);
    }));
  });

  describe('setDetails', () => {
    it('should be callable without errors (implementation for interface compliance)', () => {
      expect(() => {
        component.setDetails([]);
      }).not.toThrow();
    });
  });
});
