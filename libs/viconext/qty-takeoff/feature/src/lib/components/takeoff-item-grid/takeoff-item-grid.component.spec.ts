import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TakeoffItemGridComponent } from './takeoff-item-grid.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TakeoffItemGridColumnDefinition } from './configuration/takeoff-item-grid-column-definition';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MEPGridComponent, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { SimpleChange } from '@angular/core';

describe('TakeoffItemGridComponent', () => {
  let component: TakeoffItemGridComponent;
  let fixture: ComponentFixture<TakeoffItemGridComponent>;

  beforeEach(waitForAsync(() => {
    const columnDefinitionsStub = MockService(TakeoffItemGridColumnDefinition, {
      itemDescription: {},
      itemType: {},
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [TakeoffItemGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TakeoffItemGridColumnDefinition, useFactory: () => columnDefinitionsStub },
      ],
    }).compileComponents();
  }));

  // the "component" variable should be initialized on each test
  // it should not have the "component" variable from previous unit test
  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(TakeoffItemGridComponent);
    component = fixture.componentInstance;
  }

  it('should create', () => {
    createComponent();
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the column definition data', () => {
      const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
      takeoffItemGridColumnDefinition['itemDescription'] = createColumnOptions({
        dataField: 'itemDescription',
        caption: 'Item Description',
        allowEditing: true,
        allowSorting: false,
        cssClass: 'item-description-class',
        minWidth: 200,
        width: '30%',
      });

      takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
        dataField: 'itemType',
        caption: 'Item Type',
        allowSorting: false,
        cssClass: 'item-type-class',
        minWidth: 200,
        width: '30%',
      });

      createComponent();
      fixture.detectChanges();

      expect(component.gridOptions).toEqual(
        jasmine.objectContaining({
          hoverStateEnabled: false,
          disabled: false,
          trimValues: true,
          editing: jasmine.objectContaining({
            mode: 'cell',
          }),
        })
      );

      expect(component.gridOptions.columns[0]).toEqual(
        jasmine.objectContaining({
          allowEditing: true,
          allowSorting: false,
          cssClass: 'item-description-class',
          minWidth: 200,
          width: '30%',
          caption: 'Item Description',
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        jasmine.objectContaining({
          allowSorting: false,
          cssClass: 'item-type-class',
          minWidth: 200,
          width: '30%',
          caption: 'Item Type',
        })
      );

      expect(component.gridOptions.dataSource).toEqual(jasmine.arrayContaining(component.takeoffItems));
    });
  });

  describe('loadCellLookupData', () => {
    it('should return item types if the cell column data field is item type', () => {
      const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
      takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
        dataField: 'itemType',
        caption: 'Item Type',
      });

      createComponent();

      const cell = { column: { dataField: 'itemType' } };
      expect(component.loadCellLookupData(cell)).toEqual(jasmine.arrayContaining(component.itemTypes));
    });
  });

  describe('ngOnChanges',()=>{
    it('should refresh grid whenever there is a change in takeoff Items list',()=>{
        const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
        takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
          dataField: 'itemType',
          caption: 'Item Type',
        });
        takeoffItemGridColumnDefinition['itemDescription'] = createColumnOptions({
          dataField: 'itemDescription',
          caption: 'Item Description',
          allowEditing: true,
          allowSorting: false,
          cssClass: 'item-description-class',
          minWidth: 200,
          width: '30%',
        });
  
        createComponent();
        fixture.detectChanges();
        expect(component.gridOptions).toBeDefined();

        const newItem = {
          id: '1' ,
          itemDescription: 'desc',
          itemType: 'cable'
        }
        component.mepGrid.dxGrid = <any>{
          instance: {
            columnOption: jasmine.createSpy('columnOption'),
            beginUpdate: jasmine.createSpy('beginUpdate'),
            endUpdate: jasmine.createSpy('endUpdate'),
            refresh: jasmine.createSpy('refresh')
          },
        };

        component.ngOnChanges({
          takeoffItems : new SimpleChange(undefined, newItem, true)
        });

        expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
  
    })
  })
});
