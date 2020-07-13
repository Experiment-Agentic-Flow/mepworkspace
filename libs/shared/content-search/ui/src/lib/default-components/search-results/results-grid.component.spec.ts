import { async, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import {
  DevextremeTestDoublesModule,
  DxDataGridTestDoubleComponent,
  DxiColumnTestDoubleComponent,
  DxoPagingTestDoubleComponent,
  DxoPagerTestDoubleComponent
} from '@hcworkspace/devextreme-test-doubles';
import { ResultsGridComponent } from './results-grid.component';

describe('ResultsGridComponent', () => {
  let component: ResultsGridComponent;
  let fixture: ComponentFixture<ResultsGridComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ResultsGridComponent],
      imports: [TranslocoTestingModule, FormsModule, DevextremeTestDoublesModule],
      providers: [{ provide: TRANSLOCO_SCOPE, useValue: 'contentSearch' }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultsGridComponent);
    component = fixture.componentInstance;
    component.config = { columnDefinitions: [] };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should ensure that the grid datasource is set', () => {
    component.searchResults = ['search 1', 'search 2'];
    fixture.detectChanges();

    const grid = fixture.debugElement
      .query(By.directive(DxDataGridTestDoubleComponent))
      .injector.get(DxDataGridTestDoubleComponent);

    expect(grid.dataSource).toBeDefined();
  });

  describe('Grid Display Configuration', () => {
    it("should configure the grid's height to expand to the size of its parent", () => {
      const grid = fixture.debugElement
        .query(By.directive(DxDataGridTestDoubleComponent))
        .injector.get(DxDataGridTestDoubleComponent);
      expect(grid.height).toEqual('100%');
    });

    it('should display a border around the grid', () => {
      const grid = fixture.debugElement
        .query(By.directive(DxDataGridTestDoubleComponent))
        .injector.get(DxDataGridTestDoubleComponent);
      expect(grid.showBorders).toBeTruthy();
    });

    it('should display grid row lines', () => {
      const grid = fixture.debugElement
        .query(By.directive(DxDataGridTestDoubleComponent))
        .injector.get(DxDataGridTestDoubleComponent);
      expect(grid.showRowLines).toBeTruthy();
    });

    it('should display grid column lines', () => {
      const grid = fixture.debugElement
        .query(By.directive(DxDataGridTestDoubleComponent))
        .injector.get(DxDataGridTestDoubleComponent);
      expect(grid.showColumnLines).toBeTruthy();
    });

    it('should display a message when there are no results to be displayed', () => {
      const grid = fixture.debugElement
        .query(By.directive(DxDataGridTestDoubleComponent))
        .injector.get(DxDataGridTestDoubleComponent);
      expect(grid.noDataText).toBeDefined();
    });

    it('should display row highlighting when hovered over', () => {
      const grid = fixture.debugElement
        .query(By.directive(DxDataGridTestDoubleComponent))
        .injector.get(DxDataGridTestDoubleComponent);
      expect(grid.hoverStateEnabled).toBeTruthy();
    });
  });

  describe('Grid Column Configuration', () => {
    it('should allow columns to be resized', () => {
      const grid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).injector.get(DxDataGridTestDoubleComponent);
      expect(grid.allowColumnResizing).toBeTruthy();
    });

    it('should allow columns to be re-ordered', () => {
      const grid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).injector.get(DxDataGridTestDoubleComponent);
      expect(grid.allowColumnReordering).toBeTruthy();
    });

    it('should configure the grid columns to display the correct header', () => {
      component.config = <any>{ columnDefinitions: [{ caption: 'cell-header-a' }, { caption: 'cell-header-b' }] };
      fixture.detectChanges();

      const columns = fixture.debugElement.queryAll(By.directive(DxiColumnTestDoubleComponent)).map(e => e.injector.get(DxiColumnTestDoubleComponent));

      expect(columns[0].caption).toEqual('cell-header-a');
      expect(columns[1].caption).toEqual('cell-header-b');
    });

    it('should configure the grid columns to display the correct value', () => {
      component.config = <any>{ columnDefinitions: [{ dataField: 'cell-value-a' }, { dataField: 'cell-value-b' }] };
      fixture.detectChanges();

      const columns = fixture.debugElement.queryAll(By.directive(DxiColumnTestDoubleComponent)).map(e => e.injector.get(DxiColumnTestDoubleComponent));

      expect(columns[0].dataField).toEqual('cell-value-a');
      expect(columns[1].dataField).toEqual('cell-value-b');
    });
  });

  describe('Paging', () => {
    it('should configure the grid paging size', () => {
      component.pageSize = 7;
      fixture.detectChanges();

      const paging = fixture.debugElement
        .query(By.directive(DxoPagingTestDoubleComponent))
        .injector.get(DxoPagingTestDoubleComponent);

      expect(paging.pageSize).toEqual(7);
    });

    it('should show grid paging when result count > page size', () => {
      component.pageSize = 2;
      component.searchResults = ['item-1', 'item-2', 'item-3'];
      fixture.detectChanges();

      const pager = fixture.debugElement
        .query(By.directive(DxoPagerTestDoubleComponent))
        .injector.get(DxoPagerTestDoubleComponent);
      expect(pager.visible).toEqual(true);
    });

    it('should hide grid paging when result count < page size', () => {
      component.pageSize = 4;
      component.searchResults = ['item-1', 'item-2', 'item-3'];
      fixture.detectChanges();

      const pager = fixture.debugElement
        .query(By.directive(DxoPagerTestDoubleComponent))
        .injector.get(DxoPagerTestDoubleComponent);
      expect(pager.visible).toEqual(false);
    });

    it('should hide grid paging when result count equals the page size', () => {
      component.pageSize = 3;
      component.searchResults = ['item-1', 'item-2', 'item-3'];
      fixture.detectChanges();

      const pager = fixture.debugElement
        .query(By.directive(DxoPagerTestDoubleComponent))
        .injector.get(DxoPagerTestDoubleComponent);
      expect(pager.visible).toEqual(false);
    });

    it('should ONLY emit the page details when the user has selected to change page', () => {
      const pageChangedSpy = spyOn(component.pageChanged, 'emit');
      
      // Act
      component.gridOptionChanged({ fullName: 'paging.pageIndex', value: 1 });
      component.gridOptionChanged({ fullName: 'other.option' });
      
      // Assert
      expect(pageChangedSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Item Selection', () => {
    it('should emit the the keys of the items that have been selected', () => {
      const selectionChangedSpy = spyOn(component.selectionChanged, 'emit');
      const grid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).injector.get(DxDataGridTestDoubleComponent);
      
      // Act
      grid.onSelectionChanged.emit({ selectedRowKeys: ['key-1', 'key-2'] });
  
      // Assert
      expect(selectionChangedSpy).toHaveBeenCalledWith(['key-1','key-2']);
    });
  });  
});
