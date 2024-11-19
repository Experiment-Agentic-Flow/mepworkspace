import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import {
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { OriginType, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { MEPGridComponent, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { TakeoffItemGridColumnDefinition } from './../configuration/takeoff-item-grid-column-definition';
import { TakeoffElementGridComponent } from './quantity-takeoff-element-grid.component';
import { StateService } from '../../../application-services/state.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { TakeoffItemGridConfig } from '../configuration/takeoff-item-grid-config';

describe('TakeoffElementGridComponent', () => {
  let component: TakeoffElementGridComponent;
  let fixture: ComponentFixture<TakeoffElementGridComponent>;
  let actions$: Observable<any>;
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
  let stateService: StateService;

  const takeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
    columnOptions$: EMPTY,
    rowSelected: () => {
      return of(undefined);
    },
    selectedRowItem$: of({
      id: '1',
      itemDescription: 'item',
      itemType: QuantityTakeoffItemType.other,
      estimateId: '1',
      origin: OriginType.manual,
    }),
  });

  const columnDefinitionsStub = MockService(TakeoffItemGridColumnDefinition, {
    itemDescription: {},
    itemType: {},
    origin: {},
    documentName: {},
  });

  const stateServiceStub = MockService(StateService, {
    getAllDocumentNames: () => [],
    userId$: EMPTY,
  });

  const quantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
    getItemTypes: () => <any>{},
  });

  const estimatesApiStub = MockService(EstimatesApi);
  estimatesApiStub.selectedEstimate$ = of({
    measurementSystem: 'US customary units (feet, inches)',
  } as Estimate);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        NgSelectModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        RouterTestingModule,
      ],
      declarations: [TakeoffElementGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TakeoffItemGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: QuantityTakeoffManagerFacade, useFactory: () => takeoffManagerFacade },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
        provideMockStore(),
        provideMockActions(() => actions$),
      ],
    }).compileComponents();
  });

  // the "component" variable should be initialized on each test
  // it should not have the "component" variable from previous unit test
  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>[{ id: '1' }]);
    stateService = TestBed.inject(StateService);
    const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
    takeoffItemGridColumnDefinition['itemDescription'] = createColumnOptions({
      dataField: 'itemDescription',
      name: 'itemDescription',
      caption: 'Item Description',
      allowEditing: true,
      allowSorting: true,
      cssClass: 'item-description-class',
      width: '30%',
    });

    takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
      dataField: 'itemType',
      name: 'itemType',
      caption: 'Item Type',
      allowSorting: true,
      cssClass: 'item-type-class',
      width: '30%',
    });

    takeoffItemGridColumnDefinition['origin'] = createColumnOptions({
      dataField: 'origin',
      name: 'origin',
      caption: 'Origin',
      allowSorting: true,
      width: '30%',
    });

    takeoffItemGridColumnDefinition['documentName'] = createColumnOptions({
      dataField: 'jobModelId',
      name: 'documentName',
      dataType: 'string',
      filterOperations: ['contains'],
      allowFiltering: true,
    });

    fixture = TestBed.createComponent(TakeoffElementGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.elementGrid.dxGrid = <any>{
      instance: {
        columnOption: jasmine.createSpy('columnOption'),
        refresh: jasmine.createSpy('refresh'),
        state: jasmine.createSpy('state'),
        deselectAll: jasmine.createSpy('deselectAll'),
        deselectRows: jasmine.createSpy('deselectRows'),
        getScrollable: jasmine.createSpy('getScrollable').and.returnValue({
          scrollTo: jasmine.createSpy('scrollTo'),
        }),
      },
      dataSource: new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: [],
        }),
      }),
    };

    component.gridState = {
      columns: [
        {
          visibleIndex: 2,
          dataField: 'itemType',
          name: 'itemType',
          dataType: 'string',
          visible: true,
          fixed: true,
          visibleWidth: undefined,
        },
      ],
      filterValue: null,
      pageIndex: 0,
      pageSize: 50,
      searchText: '',
    } as any;
  }

  it('should create', () => {
    createComponent();

    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the column definition data', () => {
      createComponent();
      fixture.detectChanges();

      expect(component.gridOptions).toEqual(
        jasmine.objectContaining({
          hoverStateEnabled: true,
          disabled: false,
          columnResizingMode: 'widget',
          columnAutoWidth: true,
          wordWrapEnabled: true,
          allowColumnResizing: true,
          columnMinWidth: 16,
          editing: jasmine.objectContaining({
            mode: 'cell',
            trimValues: true,
          }),
          stateStoring: jasmine.objectContaining({
            type: 'custom',
            enabled: true,
          }),
        })
      );

      expect(component.gridOptions.columns[0]).toEqual(
        jasmine.objectContaining({
          allowEditing: true,
          allowSorting: true,
          cssClass: 'item-description-class',
          width: '30%',
          caption: 'Item Description',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        jasmine.objectContaining({
          allowSorting: true,
          cssClass: 'item-type-class',
          width: '30%',
          caption: 'Item Type',
        })
      );
      expect(component.gridOptions.columns[2]).toEqual(
        jasmine.objectContaining({
          allowSorting: true,
          width: '30%',
          caption: 'Origin',
        })
      );
      expect(component.gridOptions.columns[3]).toEqual(
        jasmine.objectContaining({
          dataField: 'jobModelId',
          name: 'documentName',
          dataType: 'string',
          filterOperations: ['contains'],
          allowFiltering: false,
        })
      );
    });
  });

  describe('onGridRowSelectionChange', () => {
    it('should update the selected row data on change', () => {
      createComponent();
      component.isRowSelected = true;
      fixture.detectChanges();

      let facade = TestBed.inject(QuantityTakeoffManagerFacade);
      let spy = spyOn(facade, 'rowSelected');
      let row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
      };
      component.gridOptions.onSelectionChanged({ selectedRowsData: [row] } as any);

      expect(spy).toHaveBeenCalledWith(row);
      expect(component.isRowSelected).toBeFalsy();
    });

    it('should not update selectedRow, if the isRowSelected is set to false', () => {
      createComponent();
      component.isRowSelected = false;
      fixture.detectChanges();
      let facade = TestBed.inject(QuantityTakeoffManagerFacade);
      let spy = spyOn(facade, 'rowSelected');
      component.gridOptions.onSelectionChanged({ selectedRowsData: undefined } as any);
      expect(spy).toHaveBeenCalledTimes(0);
    });

    it('should update the selected row data on change if the row is deselected', () => {
      createComponent();
      component.isRowSelected = false;
      component.isItemRowSelected = false;
      fixture.detectChanges();
      let facade = TestBed.inject(QuantityTakeoffManagerFacade);
      let rowSelectedSpy = spyOn(facade, 'rowSelected');
      let row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
      };

      // Simulate row deselection event
      const event = {
        selectedRowsData: [],
        currentDeselectedRowKeys: [row.id],
      };
      component.gridOptions.onSelectionChanged(event as any);
      expect(rowSelectedSpy).toHaveBeenCalledWith(undefined);
      expect(component.isRowSelected).toBeFalsy();
    });

    it('should not update the selected row data on change if doNotTriggerOnSelectionChanged is set to true', () => {
      createComponent();
      component.isRowSelected = false;
      component.isItemRowSelected = false;
      component.doNotTriggerOnSelectionChanged = true;
      fixture.detectChanges();
      let facade = TestBed.inject(QuantityTakeoffManagerFacade);
      let rowSelectedSpy = spyOn(facade, 'rowSelected');
      let row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
      };

      // Simulate row deselection event
      const event = {
        selectedRowsData: [],
        currentDeselectedRowKeys: [row.id],
      };
      component.gridOptions.onSelectionChanged(event as any);
      expect(rowSelectedSpy).not.toHaveBeenCalled();
    });
  });

  describe('onCellClick', () => {
    it('should emit the selected takeoff id when the cell is clicked', () => {
      createComponent();
      fixture.detectChanges();

      const emitterSpy = spyOn(component.selectedTakeoffId, 'emit');

      component.onCellClick({
        column: { name: 'count' },
        data: { count: { annotationId: '1234', quantityTakeoffId: '1' } },
      } as any);
      expect(emitterSpy).toHaveBeenCalledWith('1');
    });

    it('should emit clearSelectedAnnotation when the selected takeoff id is undefined on cell click', () => {
      createComponent();
      fixture.detectChanges();

      const emitterSpy = spyOn(component.selectedTakeoffId, 'emit');
      let gridConfig = TestBed.inject(TakeoffItemGridConfig);

      component.onCellClick({
        column: { name: 'count' },
        data: { count: { annotationId: '1234' } },
      } as any);
      expect(emitterSpy).toHaveBeenCalledWith(gridConfig.clearSelectedAnnotation);
    });
  });

  describe('onRowUpdated', () => {
    it('should emit the updated element id', () => {
      createComponent();
      fixture.detectChanges();

      const emitterSpy = spyOn(component.elementUpdated, 'emit');

      component.gridOptions.onRowUpdated({ key: '1' } as any);
      expect(emitterSpy).toHaveBeenCalledWith('1');
    });
  });

  describe('deSelecting the rows', () => {
    it('should clear the Takeoff Element selection if the user has clicked Takeoff Item', () => {
      createComponent();
      fixture.detectChanges();
      let row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
        parentId: null,
      };
      quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>row);
      component.ngOnInit();

      expect(component.elementGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(1);
    });

    it('should not clear the Takeoff Element selection if the user has clicked Takeoff Element itself', () => {
      createComponent();
      fixture.detectChanges();
      let row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
        parentId: '2',
      };
      quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>row);
      component.ngOnInit();

      expect(component.elementGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(0);
    });

    it('should clear the current Takeoff Element selection if the user has clicked another Takeoff Element', () => {
      createComponent();
      fixture.detectChanges();
      let row = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
        parentId: '2',
      };
      let selectedRow = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
        origin: OriginType.manual,
        estimateId: '1',
        parentId: '22',
      };
      quantityTakeoffManagerFacade.selectedRowItem$ = of(<any>selectedRow);
      component.ngOnInit();

      expect(component.elementGrid.dxGrid.instance.deselectRows).toHaveBeenCalledTimes(1);
    });
  });

  it('should set the grid state', () => {
    createComponent();
    component.gridState = {
      columns: [
        {
          visibleIndex: 2,
          dataField: 'itemType',
          name: 'itemType',
          dataType: 'string',
          visible: true,
          fixed: true,
          visibleWidth: undefined,
        },
      ],
      filterValue: null,
      pageIndex: 0,
      pageSize: 50,
      searchText: '',
    } as any;

    component.ngOnChanges({ gridState: { currentValue: component.gridState, previousValue: null } });
    expect(component.gridState).toEqual(component.gridState);
    expect(component.elementGrid.dxGrid.instance.state).toHaveBeenCalledWith(component.gridState);
  });

  it('should set the grid state if visibleWidth is auto', () => {
    createComponent();
    component.gridState = {
      columns: [
        {
          visibleIndex: 2,
          dataField: 'itemType',
          name: 'itemType',
          dataType: 'string',
          visible: true,
          fixed: true,
          width: '30px',
          visibleWidth: 'auto',
        },
      ],
      filterValue: null,
      pageIndex: 0,
      pageSize: 50,
      searchText: '',
    } as any;
    component.ngOnChanges({ gridState: { currentValue: component.gridState, previousValue: null } });
    expect(component.gridState).toEqual(component.gridState);
    expect(component.elementGrid.dxGrid.instance.state).toHaveBeenCalledWith(component.gridState);    
  });

  describe('scrollLeft', () => {
    it('grid should scroll according to the master grid scroll', () => {
      const grid = document.createElement('div');
      createComponent();
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
          totalCount() {
            return 0;
          },
          getScrollable() {
            return {
              on() {
                return;
              },
            };
          },
        },
      };
      fixture.detectChanges();
      component.scrollLeft = 10;

      component.elementGrid.gridOptions.onContentReady(contentReadyEventArgs);

      expect(component.elementGrid.dxGrid.instance.getScrollable().scrollTo).toHaveBeenCalledWith({ left: 10 });
      expect(component.elementGrid.dxGrid.instance.getScrollable().scrollTo).toHaveBeenCalledWith({
        left: component.parentGridScrollValue,
      });
    });
  });
});
