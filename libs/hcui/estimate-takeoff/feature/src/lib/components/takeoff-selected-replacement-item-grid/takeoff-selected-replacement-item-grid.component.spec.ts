import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockDirective } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffSelectedReplacementItemGridConfig } from './configuration/takeoff-selected-replacement-item-grid.config';
import { TakeoffSelectedReplacementItemGridComponent } from './takeoff-selected-replacement-item-grid.component';

describe('TakeoffSelectedReplacementItemGridComponent', () => {
  let component: TakeoffSelectedReplacementItemGridComponent;
  let fixture: ComponentFixture<TakeoffSelectedReplacementItemGridComponent>;

  beforeEach(() => {
    const getMockGridOptions = () => {
      return {
        editing: {
          mode: undefined,
          allowUpdating: true,
        },
        columns: [
          {
            dataField: 'catalogNumber',
          },
          {
            dataField: 'itemDescription',
          },
          {
            dataField: 'sizeString',
            allowEditing: true,
          },
        ],
      };
    };

    const gridConfigStub = {
      options: getMockGridOptions(),
    };

    const stateServiceStub = {
      splitPriceAndLaborUnitEnabled$: EMPTY,
    };

    TestBed.configureTestingModule({
      declarations: [
        TakeoffSelectedReplacementItemGridComponent,
        MockComponent(MEPGridComponent),
        MockDirective(MEPTemplateDirective),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: TakeoffSelectedReplacementItemGridConfig, useFactory: () => gridConfigStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    })
      .overrideComponent(TakeoffSelectedReplacementItemGridComponent, {
        set: { providers: [{ provide: TakeoffSelectedReplacementItemGridConfig, useValue: gridConfigStub }] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(TakeoffSelectedReplacementItemGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('set grid configuration', () => {
    it('should set specific configuration to the grid', () => {
      const fixture = TestBed.createComponent(TakeoffSelectedReplacementItemGridComponent);
      const component = fixture.componentInstance;

      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [],
        },
      });
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();
      expect(mepGrid.gridOptions).toBeDefined();
      expect(mepGrid.gridOptions.editing.allowUpdating).toEqual(true);
    });

    it('should display price unit and labor unit columns instead of combined one when splitting feature is enabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.splitPriceAndLaborUnitEnabled$ = of(true);

      const fixture = TestBed.createComponent(TakeoffSelectedReplacementItemGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions.columns = [
        { dataField: 'priceQuantity' },
        { dataField: 'laborQuantity' },
        { dataField: 'priceLaborUnit' },
      ];
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();
      expect(mepGrid.gridOptions).toBeDefined();
      expect(mepGrid.gridOptions.columns).toEqual(
        jasmine.arrayContaining([{ dataField: 'priceQuantity' }, { dataField: 'laborQuantity' }])
      );
      expect(mepGrid.gridOptions.columns.find((column) => column.dataField === 'priceLaborUnit')).toBeUndefined();
    });

    it('should display price labor unit column insteaf of separated ones when splitting feature is disabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.splitPriceAndLaborUnitEnabled$ = of(false);

      const fixture = TestBed.createComponent(TakeoffSelectedReplacementItemGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions.columns = [
        { dataField: 'priceQuantity' },
        { dataField: 'laborQuantity' },
        { dataField: 'priceLaborUnit' },
      ];
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();
      expect(mepGrid.gridOptions).toBeDefined();
      expect(mepGrid.gridOptions.columns).not.toEqual(
        jasmine.arrayContaining([{ dataField: 'priceQuantity' }, { dataField: 'laborQuantity' }])
      );
      expect(mepGrid.gridOptions.columns.find((column) => column.dataField === 'priceLaborUnit')).toBeDefined();
    });
  });

  it('ngOnChanges() should call updateDataSource', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.ngOnChanges();
    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
  });

  it('updateDataSource() should set gridOptions.dataSource and store with the defined selectedReplacementItem input', () => {
    const fixture = TestBed.createComponent(TakeoffSelectedReplacementItemGridComponent);
    const component = fixture.componentInstance;
    const selectedReplacementItem = <any>{ id: '1', sizes: [] };
    component.selectedReplacementItem = selectedReplacementItem;
    fixture.detectChanges();

    component.updateDataSource();

    expect(component.dataSource.store()).toBeDefined();
  });

  it('updateDataSource() should set gridOptions.dataSource and store when selectedReplacementItem input is undefined ', () => {
    const fixture = TestBed.createComponent(TakeoffSelectedReplacementItemGridComponent);
    const component = fixture.componentInstance;
    component.selectedReplacementItem = undefined;
    fixture.detectChanges();

    component.updateDataSource();

    expect(component.dataSource.store()).toBeDefined();
  });

  it('updateDataSource() should set allowEditing on false for size column when selectedReplacementItem input is undefined', () => {
    const fixture = TestBed.createComponent(TakeoffSelectedReplacementItemGridComponent);
    const component = fixture.componentInstance;
    component.selectedReplacementItem = undefined;
    fixture.detectChanges();

    const sizeColumn = component.gridOptions.columns.find((column) => column.dataField === 'sizeString');
    component.updateDataSource();

    expect(sizeColumn.allowEditing).toBe(false);
  });

  it('updateDataSource() should set allowEditing on true for size column when selectedReplacementItem is defined and there are sizes', () => {
    const fixture = TestBed.createComponent(TakeoffSelectedReplacementItemGridComponent);
    const component = fixture.componentInstance;
    const selectedReplacementItem = <any>{ id: '1', sizes: ['2', '3'] };
    component.selectedReplacementItem = selectedReplacementItem;
    fixture.detectChanges();

    const sizeColumn = component.gridOptions.columns.find((column) => column.dataField === 'sizeString');
    component.updateDataSource();

    expect(sizeColumn.allowEditing).toBe(true);
  });

  it('loadCellLookupData() should return the selectedReplacementItem if the dataField is sizeString', () => {
    const fixture = TestBed.createComponent(TakeoffSelectedReplacementItemGridComponent);
    const component = fixture.componentInstance;
    const selectedReplacementItem = <any>{ id: '1', sizes: ['2', '3'] };
    component.selectedReplacementItem = selectedReplacementItem;
    const cell = { column: { dataField: 'sizeString' } };

    fixture.detectChanges();

    const result = component.loadCellLookupData(cell);

    expect(result).toEqual(selectedReplacementItem);
  });
});
