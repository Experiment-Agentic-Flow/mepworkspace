import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { SearchInfographicComponent } from '@hcworkspace/shared/content/unified-search/ui';
import { TrimbleContentExplorerFacade } from '@hcworkspace/shared/estimating/item-library/data-access';
import { MEPGridComponent, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TrimbleContentExplorerGridColumnDefinition } from '../../grid-config/trimble-content-explorer-grid-column-definition';
import { TrimbleContentExplorerGridComponent } from './trimble-content-explorer-grid.component';
import { signal } from '@angular/core';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { RegionService } from '@hcworkspace/shared/utilities/region';

describe('TrimbleContentExplorerGridComponent', () => {
  let component: TrimbleContentExplorerGridComponent;
  let fixture: ComponentFixture<TrimbleContentExplorerGridComponent>;
  let trimbleContentExplorerGridColumnDefinition: TrimbleContentExplorerGridColumnDefinition;
  let applicationSettingsApi: ApplicationSettingsApi;
  let trimbleContentExplorerFacade: TrimbleContentExplorerFacade;
  let regionService: RegionService;

  beforeEach(async () => {
    trimbleContentExplorerGridColumnDefinition = MockService(TrimbleContentExplorerGridColumnDefinition, {
      getColumns(): any {
        return [{ caption: 'caption', dataField: 'dataField' }];
      },
    });
    trimbleContentExplorerGridColumnDefinition.discountMultiplier = { dataField: 'discountMultiplier' };
    trimbleContentExplorerGridColumnDefinition.netPrice = { dataField: 'netPrice' };
    trimbleContentExplorerGridColumnDefinition.customLabor = { dataField: 'customLabor' };
    trimbleContentExplorerGridColumnDefinition.laborUnit = { dataField: 'laborUnit' };
    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: signal('US' as Region)
    });

    trimbleContentExplorerFacade = MockService(TrimbleContentExplorerFacade, {
      getExtendedData: () => EMPTY,
    });
    trimbleContentExplorerFacade.extendedData$ = of([
      {
        id: '21757',
        topazId: '32742',
        discountMultiplier: 20,
        netPrice: 75,
        customLabor: 6,
      },
      {
        id: '242756',
        topazId: '04757',
        discountMultiplier: 2,
        netPrice: 36,
        customLabor: 1,
      },
    ]);

    regionService = MockService(RegionService);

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

  describe('After initialisation', () => {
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

    it('should display a message when there are no results to be displayed', () => {
      expect(grid.gridOptions.noDataText).toBeDefined();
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
      it('should not enable sorting if pagination mode is server', () => {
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
        expect(grid.gridOptions.sorting.mode).toEqual('none');
      });

      it('should enable sorting if pagination mode is client', () => {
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
        expect(grid.gridOptions.sorting.mode).toEqual('single');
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
        { dataField: 'laborUnit' },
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
        { dataField: 'laborUnit' },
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
        { dataField: 'laborUnit' },
      ];
      const columns = [{ dataField: 'color' }, { dataField: 'laborHours' }, { dataField: 'priceQuantity' }];
      const trimbleContentExplorerGridColumns = [
        { dataField: 'discountMultiplier' },
        { dataField: 'netPrice' },
        { dataField: 'customLabor' },
        { dataField: 'laborUnit' },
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
        { dataField: 'laborUnit' },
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
        { dataField: 'laborUnit' },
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
  });

  describe('onContentReady', () => {
    it('should emit component busy false when grid content is ready', () => {
      component.showBeginYourSearchImage = false;
      const spy = jest.spyOn(component.componentBusy, 'emit');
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
      jest.spyOn(component.componentBusy, 'emit');

      component.setSearchResults(['1', '2']);

      expect(component.componentBusy.emit).toHaveBeenCalledWith(true);
    });

    it('should emit component is busy when totalCount greater than zero', () => {
      component.showBeginYourSearchImage = false;
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      jest.spyOn(gridDataSource, 'reload');
      jest.spyOn(component.componentBusy, 'emit');

      component.setSearchResults(['1', '2']);

      expect(component.componentBusy.emit).toHaveBeenCalledWith(true);
    });

    it('should reset page index to zero when page number is 1 and grid page index is greater than one', () => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      jest.spyOn(gridDataSource, 'reload');
      jest.spyOn(gridDataSource, 'pageIndex').mockReturnValue(2 as any);

      component.setSearchResults(['1', '2']);

      expect(gridDataSource.pageIndex).toHaveBeenCalledWith(0);
    });

    it('should not reload grid if results empty and total count is greater than zero', () => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      jest.spyOn(gridDataSource, 'reload');

      component.setPagedSearchResults([], 1, 20);

      expect(gridDataSource.reload).not.toHaveBeenCalled();
    });

    it('should not reload grid if results not empty and total count is zero', () => {
      const grid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const gridDataSource = grid.gridOptions.dataSource as DataSource;
      jest.spyOn(gridDataSource, 'reload');

      component.setPagedSearchResults(['1'], 1, 0);

      expect(gridDataSource.reload).not.toHaveBeenCalled();
    });
  });

  describe('Grid Datasource', () => {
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

    it('should return mapped data correctly', fakeAsync(() => {
      trimbleContentExplorerFacade.extendedData$ = of([
        {
          id: '21757',
          topazId: '587',
          discountMultiplier: 20,
          netPrice: 75,
          customLabor: 6,
        },
        {
          id: '242756',
          topazId: '04757',
          discountMultiplier: 2,
          netPrice: 36,
          customLabor: 1,
        },
      ]);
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
          id: '587',
          unitPrice: 458,
          laborHours: 85,
        },
        {
          id: '7458',
          unitPrice: 758,
          laborHours: 62,
        },
      ];
      component.setSearchResults(mockSearchResults);

      const expectedResult = [
        {
          id: '587',
          unitPrice: 458,
          discountMultiplier: 20,
          netPrice: 75,
          laborHours: 85,
          customLabor: 6,
        },
        {
          id: '7458',
          unitPrice: 758,
          discountMultiplier: 1,
          netPrice: 758,
          laborHours: 62,
          customLabor: 62,
        },
      ];
      let resultData;
      gridDataSource.load().then((data) => (resultData = data));
      tick(100);

      expect(resultData).toEqual(expectedResult);
    }));

    [
      { region: "UK", expected: '£' },
      { region: "US", expected: '$' },
      { region: 'CA', expected: '$' },
    ].forEach((testCase) => {
      it(`should set currency symbol ${testCase.expected} on data source when region is  ${testCase.region}`, () => {
        const fixture = TestBed.createComponent(TrimbleContentExplorerGridComponent);
        const component = fixture.componentInstance;

        jest.spyOn(applicationSettingsApi, 'region').mockReturnValue(testCase.region as Region)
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
  });
});
