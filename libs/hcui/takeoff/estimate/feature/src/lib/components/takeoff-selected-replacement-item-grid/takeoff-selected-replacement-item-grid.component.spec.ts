import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockDirective } from 'ng-mocks';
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


    TestBed.configureTestingModule({
      declarations: [
        TakeoffSelectedReplacementItemGridComponent,
        MockComponent(MEPGridComponent),
        MockDirective(MEPTemplateDirective),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: TakeoffSelectedReplacementItemGridConfig, useFactory: () => gridConfigStub },
        provideZoneChangeDetection()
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

  });

  it('ngOnChanges() should call updateDataSource', () => {
    const updateDataSourceSpy = jest.spyOn(component, 'updateDataSource').mockImplementation();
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
