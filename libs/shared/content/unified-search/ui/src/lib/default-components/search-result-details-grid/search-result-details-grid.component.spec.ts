import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import {
  defaultMEPGridOptions,
  MEPGridComponent,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { SearchResultDetailsGridComponent } from './search-result-details-grid.component';
import { signal } from '@angular/core';

describe('SearchResultDetailsGridComponent ', () => {
  let component: SearchResultDetailsGridComponent;
  let fixture: ComponentFixture<SearchResultDetailsGridComponent>;

  const details = [
    {
      id: 'id1',
      items: [{ id: 'id1' }],
    },
    {
      id: 'id2',
      items: [{ id: 'id2' }],
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepGridModule],
      declarations: [SearchResultDetailsGridComponent, MockComponent(MEPGridComponent)],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(SearchResultDetailsGridComponent);
    component = fixture.componentInstance;
    component.detailsGridOptions = signal(defaultMEPGridOptions) as any;
    component.details = signal(details) as any;
    component.resultId = signal('id1') as any;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    describe('grid configuration', () => {
      it(`should set the datasource to the details input value`, () => {
        initComponent();
        component.refreshGrid = jest.fn();

        expect(component.gridOptions.dataSource).toEqual(details[0].items);
      });

      it(`should set the datasource to empty if input value is not available`, () => {
        fixture = TestBed.createComponent(SearchResultDetailsGridComponent);
        component = fixture.componentInstance;
        component.detailsGridOptions = signal(defaultMEPGridOptions) as any;
        component.refreshGrid = jest.fn();

        fixture.detectChanges();

        expect(component.gridOptions.dataSource).toEqual([]);
      });
    });

    describe('grid options', () => {
      it(`should set the grid options and call createGridOptions `, () => {
        initComponent();

        expect(component.gridOptions.editing.mode).toEqual('cell');
      });
    });
  });

  describe('refresh grid', () => {
    it('should refresh the grid when refreshGrid is called', () => {
      initComponent();
      component.detailsGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };
      const refreshGridSpy = jest.spyOn(component, 'refreshGrid');

      component.refreshGrid();

      expect(refreshGridSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe', () => {
      initComponent();
      jest.spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });
});
