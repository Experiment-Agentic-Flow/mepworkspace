import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import {
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { OriginType, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { MEPGridComponent, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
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

describe('TakeoffElementGridComponent', () => {
  let component: TakeoffElementGridComponent;
  let fixture: ComponentFixture<TakeoffElementGridComponent>;
  let actions$: Observable<any>;
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
  let stateService: StateService;

  const takeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
    rowSelected: () => {
      return of(undefined);
    },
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
      dataField: 'instanceId',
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

    component.quantityElementsList = [];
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
          trimValues: true,
          columnResizingMode: 'widget',
          columnAutoWidth: true,
          wordWrapEnabled: true,
          allowColumnResizing: true,
          columnMinWidth: 16,
          editing: jasmine.objectContaining({
            mode: 'cell',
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
          dataField: 'instanceId',
          name: 'documentName',
          dataType: 'string',
          filterOperations: ['contains'],
          allowFiltering: true,
        })
      );
    });
  });

  describe('loadCellLookupData', () => {
    it('should return item types if the cell column data field is item type', () => {
      const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
      takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
        dataField: 'itemType',
        caption: 'Item Type',
        name: 'itemType',
      });

      createComponent();
      fixture.detectChanges();

      const cell = { column: { dataField: 'itemType' } };
      expect(component.loadCellLookupData(cell)).toEqual(component.itemTypes);
    });
  });

  describe('takeoffQuantityCellLookupData() ', () => {
    it('should set the cell as read only or not based on the item type ', () => {
      let cellData = {
        column: {
          dataField: 'count',
          name: 'count',
        },
        row: {
          data: { itemType: 'window' },
        },
        data: {
          count: { value: 12, annotationId: '12-34' },
        },
      };

      const columnDefinitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      columnDefinitions.getDefaultColumnDefinitions('count', 'Count');

      const fixture = TestBed.createComponent(TakeoffElementGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      let result = component.takeoffQuantityCellLookupData(cellData);

      expect(result).toEqual({ isReadOnly: true, showAnnotationIcon: true });

      cellData = {
        column: {
          dataField: 'itemType',
          name: 'itemType',
        },
        row: {
          data: { itemType: 'window' },
        },
        data: {
          count: { value: 12, annotationId: '12-34' },
        },
      };
      result = component.takeoffQuantityCellLookupData(cellData);
      expect(result).toEqual({ isReadOnly: false, showAnnotationIcon: false });
    });
  });

  describe('onGridRowSelectionChange', () => {
    it('should updated the selected row data on change', () => {
      createComponent();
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
      component.gridOptions.onSelectionChanged({ selectedRowsData: row } as any);

      expect(spy).toHaveBeenCalledWith(row);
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
  });

  describe('getCustomCellDisplayValue', () => {
    it('should return the translated value for the item type', () => {
      createComponent();
      let cellData = {
        column: {
          dataField: 'itemType',
          name: 'itemType',
        },
        value: 'window',
      };
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'Window';
      };

      const result = component.getCustomCellDisplayValue(cellData);

      expect(result).toEqual('Window');
    });

    it('should not throw error, instead should return empty string, if the value for the item type n is undefined or numeric', () => {
      createComponent();
      let cellData = {
        column: {
          dataField: 'itemType',
          name: 'itemType',
        },
        value: 1,
      };

      const result = component.getCustomCellDisplayValue(cellData);
      expect(result).toEqual('');
    });

    it('should return the document name', () => {
      createComponent();
      let cellData = {
        column: {
          dataField: 'instanceId',
          name: 'itemType',
        },
        data: {
          instanceId: '1-1',
        },
      };
      stateService.getAllDocumentNames = () => {
        return [{ id: '1-1', name: 'Document 1' }];
      };
      const result = component.getCustomCellDisplayValue(cellData);
      expect(result).toEqual('Document 1');
    });

    it('should return the cell value if the column is not Item Type and Document Name', () => {
      createComponent();
      let cellData = {
        column: {
          dataField: 'count',
          name: 'Count',
        },
        value: 1
      };
      
      const result = component.getCustomCellDisplayValue(cellData);
      expect(result).toEqual(1);
    });
  });
});
