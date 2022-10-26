import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import {
  DevextremeTestDoublesModule,
  DxDataGridTestDoubleComponent,
  DxiColumnTestDoubleComponent,
  DxoPagingTestDoubleComponent,
  DxoPagerTestDoubleComponent,
  DxoSortingTestDoubleComponent,
  DxoHeaderFilterTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { ResultsGridComponent } from './results-grid.component';
import { BeginYourSearchComponent } from '../begin-your-search/begin-your-search.component';
import { Component } from '@angular/core';
import { ContentHostDirective } from '../../directives/content-host.directive';

@Component({ selector: 'mock-cell-template' })
class MockCellTemplateComponent {}

describe('ResultsGridComponent', () => {
  let component: ResultsGridComponent;
  let fixture: ComponentFixture<ResultsGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ResultsGridComponent, BeginYourSearchComponent, ContentHostDirective],
      imports: [TranslocoTestingModule, FormsModule, DevextremeTestDoublesModule],
      providers: [
        { provide: TRANSLOCO_SCOPE, useValue: 'contentSearch' },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ResultsGridComponent);
    component = fixture.componentInstance;
    component.config = { columnDefinitions: [] };
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should ensure that the grid datasource is set', () => {
    spyOn(component.componentBusy, 'emit');
    component.showBeginYourSearchImage = false;
    component.setSearchResults(['search 1', 'search 2']);
    fixture.detectChanges();

    const grid = fixture.debugElement
      .query(By.directive(DxDataGridTestDoubleComponent))
      .injector.get(DxDataGridTestDoubleComponent);

    expect(component.componentBusy.emit).toHaveBeenCalledWith(true);
    expect(grid.dataSource).toBeDefined();
  });

  it('should emit component is not busy when datasource is ready', () => {
    component.showBeginYourSearchImage = false;
    const mockEventArg = {
      component: {
        totalCount() {
          return 10;
        },
      },
    };

    spyOn(component.componentBusy, 'emit');
    component.datasourceReady(mockEventArg);

    expect(component.componentBusy.emit).toHaveBeenCalledWith(false);
  });

  it('should not emit component busy until search been start', () => {
    spyOn(component.componentBusy, 'emit');

    component.setSearchResults();

    expect(component.componentBusy.emit).not.toHaveBeenCalled();
  });

  describe('After initialisation', () => {
    it('should display the Begin Your Search image instead of the search results ONLY up until a search has been performed', () => {
      const beginYourSearchComponent = fixture.debugElement
        .query(By.directive(BeginYourSearchComponent))
        .injector.get(BeginYourSearchComponent);

      expect(beginYourSearchComponent).not.toBeNull();
    });

    it('should set the Begin Your Search title txt to the title in the config if set', () => {
      component.config = component.config = <any>{
        beginYourSearchTextTitle: 'test title',
        beginYourSearchTextMessage: 'test message',
      };
      fixture.detectChanges();

      const beginSearchComponent = fixture.debugElement
        .query(By.directive(BeginYourSearchComponent))
        .injector.get(BeginYourSearchComponent);

      expect(beginSearchComponent.title).toBe('test title');
      expect(beginSearchComponent.message).toBe('test message');
    });

    it('should set the Begin Your Search title txt to the default if not set in the config', () => {
      fixture.detectChanges();

      const beginSearchComponent = fixture.debugElement
        .query(By.directive(BeginYourSearchComponent))
        .injector.get(BeginYourSearchComponent);

      expect(beginSearchComponent.title).toContain('beginYourSearch.title');
      expect(beginSearchComponent.message).toContain('beginYourSearch.message');
    });
  });

  describe('Grid Display Configuration', () => {
    let grid;
    beforeEach(() => {
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      grid = fixture.debugElement
        .query(By.directive(DxDataGridTestDoubleComponent))
        .injector.get(DxDataGridTestDoubleComponent);
    });

    it("should configure the grid's height to expand to the size of its parent", () => {
      expect(grid.height).toEqual('100%');
    });

    it('should display a border around the grid', () => {
      expect(grid.showBorders).toBeTruthy();
    });

    it('should display grid row lines', () => {
      expect(grid.showRowLines).toBeTruthy();
    });

    it('should display grid column lines', () => {
      expect(grid.showColumnLines).toBeTruthy();
    });

    it('should display a message when there are no results to be displayed', () => {
      expect(grid.noDataText).toBeDefined();
    });

    it('should display row highlighting when hovered over', () => {
      expect(grid.hoverStateEnabled).toBeTruthy();
    });
  });

  describe('Grid Column Configuration', () => {
    it('should allow columns to be resized', () => {
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const grid = fixture.debugElement
        .query(By.directive(DxDataGridTestDoubleComponent))
        .injector.get(DxDataGridTestDoubleComponent);
      expect(grid.allowColumnResizing).toBeTruthy();
    });

    it('should allow columns to be re-ordered', () => {
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const grid = fixture.debugElement
        .query(By.directive(DxDataGridTestDoubleComponent))
        .injector.get(DxDataGridTestDoubleComponent);
      expect(grid.allowColumnReordering).toBeTruthy();
    });

    it('should configure the grid columns to display the correct header', () => {
      component.config = <any>{ columnDefinitions: [{ caption: 'cell-header-a' }, { caption: 'cell-header-b' }] };
      component.showBeginYourSearchImage = false;

      fixture.detectChanges();

      const columns = fixture.debugElement
        .queryAll(By.directive(DxiColumnTestDoubleComponent))
        .map((e) => e.injector.get(DxiColumnTestDoubleComponent));

      expect(columns[0].caption).toEqual('cell-header-a');
      expect(columns[1].caption).toEqual('cell-header-b');
    });

    it('should configure the grid columns to display the correct value', () => {
      component.config = <any>{ columnDefinitions: [{ dataField: 'cell-value-a' }, { dataField: 'cell-value-b' }] };
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const columns = fixture.debugElement
        .queryAll(By.directive(DxiColumnTestDoubleComponent))
        .map((e) => e.injector.get(DxiColumnTestDoubleComponent));

      expect(columns[0].dataField).toEqual('cell-value-a');
      expect(columns[1].dataField).toEqual('cell-value-b');
    });

    it('should hide the the grid columns if visibility set to false', () => {
      component.config = <any>{
        columnDefinitions: [{ dataField: 'cell-value-a' }, { dataField: 'cell-value-b', visible: false }],
      };
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const columns = fixture.debugElement
        .queryAll(By.directive(DxiColumnTestDoubleComponent))
        .map((e) => e.injector.get(DxiColumnTestDoubleComponent));

      expect(columns[0].visible).toEqual(true);
      expect(columns[1].visible).toEqual(false);
    });
  });

  describe('Paging', () => {
    it('should configure the grid paging size', () => {
      component.showBeginYourSearchImage = false;
      component.pageSize = 7;
      component.setSearchResults();
      fixture.detectChanges();

      const paging = fixture.debugElement
        .query(By.directive(DxoPagingTestDoubleComponent))
        .injector.get(DxoPagingTestDoubleComponent);

      expect(paging.pageSize).toEqual(7);
    });

    it('should show grid paging when result count > page size', () => {
      component.showBeginYourSearchImage = false;
      component.pageSize = 2;
      component.setPagedSearchResults(['item-1', 'item-2', 'item-3'], 1, 9);
      fixture.detectChanges();

      const mockEventArg = {
        component: {
          totalCount() {
            return 3;
          },
        },
      };

      const grid = fixture.debugElement
        .query(By.directive(DxDataGridTestDoubleComponent))
        .injector.get(DxDataGridTestDoubleComponent);

      // Act
      grid.onContentReady.emit(mockEventArg);

      fixture.detectChanges();

      const pager = fixture.debugElement
        .query(By.directive(DxoPagerTestDoubleComponent))
        .injector.get(DxoPagerTestDoubleComponent);

      expect(pager.visible).toEqual(true);
    });

    it('should hide grid paging when result count < page size', () => {
      component.showBeginYourSearchImage = false;
      component.pageSize = 4;
      component.setSearchResults(['item-1', 'item-2', 'item-3']);
      fixture.detectChanges();

      const pager = fixture.debugElement
        .query(By.directive(DxoPagerTestDoubleComponent))
        .injector.get(DxoPagerTestDoubleComponent);
      expect(pager.visible).toEqual(false);
    });

    it('should hide grid paging when result count equals the page size', () => {
      component.showBeginYourSearchImage = false;
      component.pageSize = 3;
      component.setSearchResults(['item-1', 'item-2', 'item-3']);
      fixture.detectChanges();

      const pager = fixture.debugElement
        .query(By.directive(DxoPagerTestDoubleComponent))
        .injector.get(DxoPagerTestDoubleComponent);
      expect(pager.visible).toEqual(false);
    });

    it('should ONLY emit the page details when the user has selected to change page', () => {
      const pageChangedSpy = spyOn(component.pageChanged, 'emit');
      component.paginationMode = 'server';
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      // Act
      component.gridOptionChanged({ fullName: 'paging.pageIndex', value: 1 });
      component.gridOptionChanged({ fullName: 'other.option' });

      // Assert
      expect(pageChangedSpy).toHaveBeenCalledTimes(1);
    });

    it('should ONLY emit page busy event when client side paging and paging.pageIndex', () => {
      const componentBusySpy = spyOn(component.componentBusy, 'emit');
      component.paginationMode = 'client';
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      // Act
      component.gridOptionChanged({ fullName: 'paging.pageIndex', value: 1 });
      component.gridOptionChanged({ fullName: 'other.option' });

      // Assert
      expect(componentBusySpy).toHaveBeenCalledTimes(1);
    });

    it('should ONLY emit page busy event when client side paging and column sortOrder or filterValues event', () => {
      const componentBusySpy = spyOn(component.componentBusy, 'emit');
      component.paginationMode = 'client';
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      // Act
      component.gridOptionChanged({ name: 'columns', fullName: 'columns.sortOrder', value: 1 });
      component.gridOptionChanged({ name: 'columns', fullName: 'columns.filterValues', value: 1 });

      // Assert
      expect(componentBusySpy).toHaveBeenCalledTimes(2);
    });

    it('should not emit the page details when the pagination mode is client', () => {
      const pageChangedSpy = spyOn(component.pageChanged, 'emit');
      component.paginationMode = 'client';
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      // Act
      component.gridOptionChanged({ fullName: 'paging.pageIndex', value: 1 });

      // Assert
      expect(pageChangedSpy).not.toHaveBeenCalled();
    });

    it('should not emit the page details when resetting the paging due to a new search', () => {
      const pageChangedSpy = spyOn(component.pageChanged, 'emit');
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      component.dataGrid.instance.pageIndex = jasmine.createSpy('pageIndex').and.returnValue(2);
      component.paginationMode = 'server';

      // Act
      component.gridOptionChanged({ fullName: 'paging.pageIndex', value: 1 });
      component.setPagedSearchResults(undefined, 4, 9);
      component.gridOptionChanged({ fullName: 'paging.pageIndex', value: 1 });

      // Assert
      expect(pageChangedSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit the component is busy when the pagination mode is client', () => {
      spyOn(component.componentBusy, 'emit');
      component.paginationMode = 'client';
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      // Act
      component.gridOptionChanged({ fullName: 'paging.pageIndex', value: 1 });

      // Assert
      expect(component.componentBusy.emit).toHaveBeenCalledWith(true);
    });
  });

  describe('Item Selection', () => {
    it('should emit the the keys of the items that have been selected', () => {
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const selectionChangedSpy = spyOn(component.selectedItemsChanged, 'emit');
      const grid = fixture.debugElement
        .query(By.directive(DxDataGridTestDoubleComponent))
        .injector.get(DxDataGridTestDoubleComponent);

      // Act
      grid.onSelectionChanged.emit({ selectedRowKeys: ['key-1', 'key-2'] });

      // Assert
      expect(component.selectedItems).toEqual(['key-1', 'key-2']);
      expect(selectionChangedSpy).toHaveBeenCalledWith(['key-1', 'key-2']);
    });
  });

  describe('Search Results', () => {
    it('should set just search results', () => {
      component.setSearchResults([{ id: '1' }, { id: '2' }]);
      expect(component.searchResults.length).toEqual(2);
      expect(component.searchResults).toEqual([{ id: '1' }, { id: '2' }]);
    });

    it('should update the search results to include the first page of results', () => {
      component.pageSize = 3;
      component.paginationMode = 'server';

      component.setPagedSearchResults([{ id: '1' }, { id: '2' }, { id: '3' }], 1, 9);

      expect(component.searchResults[0].id).toEqual('1');
      expect(component.searchResults[1].id).toEqual('2');
      expect(component.searchResults[2].id).toEqual('3');
      expect(component.searchResults.length).toEqual(9);
    });

    it('should update the search results to include a middle page of results', () => {
      component.pageSize = 3;
      component.paginationMode = 'server';

      component.setPagedSearchResults([{ id: '4' }, { id: '5' }, { id: '6' }], 2, 9);

      expect(component.searchResults[3].id).toEqual('4');
      expect(component.searchResults[4].id).toEqual('5');
      expect(component.searchResults[5].id).toEqual('6');
      expect(component.searchResults.length).toEqual(9);
    });

    it('should update the search results to include the last page of results', () => {
      component.pageSize = 3;
      component.paginationMode = 'server';

      component.setPagedSearchResults([{ id: '7' }, { id: '8' }, { id: '9' }], 3, 9);

      expect(component.searchResults[6].id).toEqual('7');
      expect(component.searchResults[7].id).toEqual('8');
      expect(component.searchResults[8].id).toEqual('9');
      expect(component.searchResults.length).toEqual(9);
    });

    it('should pad the search results with empty results', () => {
      component.pageSize = 2;
      component.paginationMode = 'server';

      component.setPagedSearchResults([{ id: '3' }, { id: '4' }], 2, 5);

      expect(component.searchResults[0].id).toBeNull();
      expect(component.searchResults[1].id).toBeNull();
      expect(component.searchResults[2].id).toBe('3');
      expect(component.searchResults[3].id).toBe('4');
      expect(component.searchResults[4].id).toBeNull();
      expect(component.searchResults.length).toEqual(5);
    });

    it('should set component busy status while setting paged search results', () => {
      component.pageSize = 2;
      component.paginationMode = 'server';
      component.showBeginYourSearchImage = false;
      spyOn(component.componentBusy, 'emit');

      component.setPagedSearchResults([{ id: '3' }, { id: '4' }], 2, 5);

      expect(component.componentBusy.emit).toHaveBeenCalledWith(true);
    });

    it('should not set component busy status while setting empty paged search results and datasource already empty', () => {
      component.pageSize = 2;
      component.paginationMode = 'server';
      spyOn(component.componentBusy, 'emit');

      component.setPagedSearchResults([], 2, 0);

      expect(component.componentBusy.emit).not.toHaveBeenCalled();
    });
  });

  describe('Sorting', () => {
    it('should enable the sorting option', () => {
      component.paginationMode = 'client';
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const sorting = fixture.debugElement
        .query(By.directive(DxoSortingTestDoubleComponent))
        .injector.get(DxoSortingTestDoubleComponent);
      expect(sorting.mode).toEqual('single');
    });

    it('should disable the sorting option', () => {
      component.paginationMode = 'server';
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const sorting = fixture.debugElement
        .query(By.directive(DxoSortingTestDoubleComponent))
        .injector.get(DxoSortingTestDoubleComponent);
      expect(sorting.mode).toEqual('none');
    });

    it('should configure the grid columns sort setting to match the sorting column option', () => {
      component.searchResults = [{ id: 1 }];
      component.config = <any>{
        columnDefinitions: [{ caption: 'cell-header-a' }, { caption: 'cell-header-b', allowSorting: true }],
      };
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const columns = fixture.debugElement
        .queryAll(By.directive(DxiColumnTestDoubleComponent))
        .map((e) => e.injector.get(DxiColumnTestDoubleComponent));

      expect(columns[0].caption).toEqual('cell-header-a');
      expect(columns[0].allowSorting).toBeFalsy();
      expect(columns[1].caption).toEqual('cell-header-b');
      expect(columns[1].allowSorting).toBeTruthy();
    });
  });

  describe('Filtering', () => {
    it('should configure the grid columns filter to display filter option', () => {
      component.enableColumnFilter = true;
      component.searchResults = [{ id: 1 }];
      component.config = <any>{
        columnDefinitions: [{ caption: 'cell-header-a' }, { caption: 'cell-header-b', allowFiltering: true }],
      };
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const columns = fixture.debugElement
        .queryAll(By.directive(DxiColumnTestDoubleComponent))
        .map((e) => e.injector.get(DxiColumnTestDoubleComponent));

      const grid = fixture.debugElement
        .query(By.directive(DxoHeaderFilterTestDoubleComponent))
        .injector.get(DxoHeaderFilterTestDoubleComponent);
      expect(grid.visible).toBeTruthy();

      expect(columns[0].caption).toEqual('cell-header-a');
      expect(columns[0].allowHeaderFiltering).toBeFalsy();
      expect(columns[1].caption).toEqual('cell-header-b');
      expect(columns[1].allowHeaderFiltering).toBeTruthy();
      expect(component.enableColumnFilter).toBeTruthy();
    });

    it('should not enable the header filter option if content search "enableColumnFilter" is false', () => {
      component.enableColumnFilter = false;
      component.searchResults = [{ id: 1 }];
      component.config = <any>{
        columnDefinitions: [{ caption: 'cell-header-a' }, { caption: 'cell-header-b', allowFiltering: true }],
      };
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const columns = fixture.debugElement
        .queryAll(By.directive(DxiColumnTestDoubleComponent))
        .map((e) => e.injector.get(DxiColumnTestDoubleComponent));

      const grid = fixture.debugElement
        .query(By.directive(DxoHeaderFilterTestDoubleComponent))
        .injector.get(DxoHeaderFilterTestDoubleComponent);
      expect(grid.visible).toBeFalsy();

      expect(columns[0].caption).toEqual('cell-header-a');
      expect(columns[0].allowHeaderFiltering).toBeFalsy();
      expect(columns[1].caption).toEqual('cell-header-b');
      expect(columns[1].allowHeaderFiltering).toBeTruthy();
    });

    it('should not enable the header filter option if search results are empty', () => {
      component.enableColumnFilter = true;
      component.searchResults = [];
      component.config = <any>{
        columnDefinitions: [{ caption: 'cell-header-a' }, { caption: 'cell-header-b', allowFiltering: true }],
      };
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      const columns = fixture.debugElement
        .queryAll(By.directive(DxiColumnTestDoubleComponent))
        .map((e) => e.injector.get(DxiColumnTestDoubleComponent));

      const grid = fixture.debugElement
        .query(By.directive(DxoHeaderFilterTestDoubleComponent))
        .injector.get(DxoHeaderFilterTestDoubleComponent);
      expect(grid.visible).toBeFalsy();

      expect(columns[0].caption).toEqual('cell-header-a');
      expect(columns[0].allowHeaderFiltering).toBeFalsy();
      expect(columns[1].caption).toEqual('cell-header-b');
      expect(columns[1].allowHeaderFiltering).toBeTruthy();
    });
  });

  describe('selectRow', () => {
    it('should select rows with provided selected items', () => {
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      component.dataGrid.instance.selectRows = jasmine.createSpy('selectRows');

      component.selectedItems = ['1'];
      fixture.detectChanges();

      expect(component.dataGrid.instance.selectRows).toHaveBeenCalledWith(['1'], false);
    });

    it('should clear selection if no selected items', () => {
      component.config = { columnDefinitions: [] };
      component.dataGrid.instance.selectRows = jasmine.createSpy('selectRows');

      component.selectedItems = ['1'];
      component.showBeginYourSearchImage = false;
      fixture.detectChanges();

      component.dataGrid.instance.clearSelection = jasmine.createSpy('clearSelection');

      component.selectedItems = undefined;
      fixture.detectChanges();

      expect(component.dataGrid.instance.clearSelection).toHaveBeenCalled();
    });
  });

  describe('custom templates', () => {
    it(`should create the cell template in the DOM`, () => {
      const fixture = TestBed.createComponent(ResultsGridComponent);
      fixture.componentInstance.config = <any>{
        columnDefinitions: [
          { customCellTemplate: { templateName: 'cell-template', component: MockCellTemplateComponent } },
        ],
      };
      fixture.detectChanges();

      const templateElement = fixture.debugElement.query(By.directive(MockCellTemplateComponent));
      expect(templateElement).toBeTruthy();
    });
  });

  describe('onRowDblClicked', () => {
    it('should emit on double click', () => {
      const spy = spyOn(component.rowDblClicked, 'emit');
      component.onRowDblClicked({});
      expect(spy).toHaveBeenCalled();
    });
  });
});
