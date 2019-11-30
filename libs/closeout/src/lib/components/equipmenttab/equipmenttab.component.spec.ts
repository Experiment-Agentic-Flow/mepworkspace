import { EquipmentViewModel, NewEquipmentViewModel } from './../../../../../persist/src/lib/+state/closeout/models/equipment';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { EquipmenttabComponent } from './equipmenttab.component';
import { of } from 'rxjs';
import { CloseoutFacade, EquipmentPayloadModel, RateType, LicenseFacade } from '@hcworkspace/persist';

describe('EquipmenttabComponent', () => {
  let foo: EquipmentPayloadModel;
  let component: EquipmenttabComponent;
  let fixture: ComponentFixture<EquipmenttabComponent>;

  class EquipMock implements EquipmentPayloadModel {
    id: string;
    estimateId: string;
    equipmentList: EquipmentViewModel[];
    equipmentInitialCost: number;
    equipmentTotalCost: number;
  }

  class EqplistMock implements EquipmentViewModel {
    id: string;
    equipment: string;
    quantity: number;
    rentalLength: number;
    rateType: RateType;
    rentalRate: number;
    initialTotal: number;
    tax: number;
    overhead: number;
    markup: number;
    adjustedTotal: number;
    delete: boolean;
  }
  foo = new EquipMock();
  foo.id = '123';
  foo.estimateId = '111';
  foo.equipmentInitialCost = 1;
  foo.equipmentTotalCost = 2;
  foo.equipmentList = new Array<EqplistMock>();
  foo.equipmentList.push({
    id: '123',
    equipment: '123',
    quantity: 1,
    rentalLength: 2,
    rateType: RateType.Weekly,
    rentalRate: 2,
    initialTotal: 2,
    tax: 2,
    overhead: 2,
    markup: 2,
    adjustedTotal: 2,
    delete: true
  });

  beforeEach(async(() => {
    const closeoutFacade = <any>{
      get equipment$() {
        return of();
      }
    };

    const licenseFacadeStub = <any>{
      get isUkLicenseFlag$() {
        return of(true);
      }
    };

    TestBed.configureTestingModule({
      declarations: [EquipmenttabComponent],
      imports: [DevextremeTestDoublesModule],
      providers: [
        EquipmenttabComponent,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EquipmenttabComponent);
    component = fixture.componentInstance;  
    component.equipmentPayloadModel = foo;  
    component.dataGrid = <any>{ instance: { 
      columnOption: jasmine.createSpy('columnOption')
      }
    };
    fixture.detectChanges();
  });

  it('should be created', () => {

    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    expect(subject).toBeTruthy();
  });

  it('should call deleteRow when deleteRow is clicked', () => {
    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    const spy = spyOn(subject, 'dataSourceDeleting').and.callFake(() => { });
    const data = { row: { rowIndex: 1, key: { id: 'id-1' } } };
    subject.deleteRow(data);
    expect(subject.dataSourceDeleting).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith('id-1');
  });

  it('should handle dataSourceDeleting', () => {

    const spy = spyOn(component.saveEquipment, 'emit');
  
    component.equipmentPayloadModel.equipmentList = foo.equipmentList
    component.equipmentPayloadModel.equipmentList.push({
      id: '123',
      equipment: '123',
      quantity: 1,
      rentalLength: 2,
      rateType: RateType.Weekly,
      rentalRate: 2,
      initialTotal: 2,
      tax: 2,
      overhead: 2,
      markup: 2,
      adjustedTotal: 2,
      delete: true
    });

    component.dataSourceDeleting('123');
    expect(spy).toHaveBeenCalled();
  });

  it('should emit save of equipment payload when a value is changed in the grid', () => {
    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);

    class EquipMock implements EquipmentPayloadModel {
      id: string;
      estimateId: string;
      equipmentList: EquipmentViewModel[];
      equipmentInitialCost: number;
      equipmentTotalCost: number;
    }

    class EqplistMock implements EquipmentViewModel {
      id: '123';
      equipment: string;
      quantity: number;
      rentalLength: number;
      rateType: RateType;
      rentalRate: number;
      initialTotal: number;
      tax: number;
      overhead: number;
      markup: number;
      adjustedTotal: number;
      delete: boolean;
    }
    foo = new EquipMock();
    foo.id = '123';
    foo.estimateId = '111';
    foo.equipmentInitialCost = 1;
    foo.equipmentTotalCost = 2;
    foo.equipmentList = new Array<EqplistMock>();
    foo.equipmentList.push({
      id: '123',
      equipment: '123',
      quantity: 1,
      rentalLength: 2,
      rateType: RateType.Weekly,
      rentalRate: 2,
      initialTotal: 2,
      tax: 2,
      overhead: 2,
      markup: 2,
      adjustedTotal: 2,
      delete: true
    });
    subject.equipmentPayloadModel = foo;
    subject.equipmentPayloadModel.equipmentList = foo.equipmentList;
    const update = { quantity: 2 };
    const eventData = {
      oldData: {
        quantity: 1
      },
      newData: {
        quantity: 2
      }
    };

    const spyOnRowUpdating = spyOn(subject, 'onRowUpdating').and.callThrough();
    const spyconsolidateChanges = spyOn(subject, 'consolidateChanges').and.callThrough();
    const spy = spyOn(subject.saveEquipment, 'emit');

    const key = '123';

    const equipmentListIndex = subject.equipmentPayloadModel.equipmentList.findIndex(x => x.id === key);
    subject.equipmentPayloadModel.equipmentList[equipmentListIndex].quantity = update.quantity;
    subject.onRowUpdating(eventData);
    subject.consolidateChanges(eventData.oldData, eventData.newData);

    expect(spy).toHaveBeenCalledWith(subject.equipmentPayloadModel);
    expect(spyOnRowUpdating).toHaveBeenCalled();
    expect(spyconsolidateChanges).toHaveBeenCalled();

  })

  it('should add function to editorOptions.onFocusIn with onEditorPreparing call', () => {
    var fakeEl = {
      parentType: 'dataRow',
      editorOptions: { onFocusIn: null }
    };

    component.onEditorPreparing(fakeEl);
    expect(fakeEl.editorOptions).toBeTruthy();
  });

  it('should preventDefault only on delete kepress when caught with onKeyPress', () => {
    const fakeEvent = {
      event: {
        keyCode: 88,
        preventDefault: function () { }
      }
    };
    spyOn(fakeEvent.event, 'preventDefault');
    component.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).not.toHaveBeenCalled();

    fakeEvent.event.keyCode = 46;
    component.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).toHaveBeenCalled();
  });

  it('should not update tax/overhead/markup from input change if already defined', () =>{
    class EquipMock implements EquipmentPayloadModel {
      id: string;
      estimateId: string;
      equipmentList: EquipmentViewModel[];
      equipmentInitialCost: number;
      equipmentTotalCost: number;
    }
  
    class EqplistMock implements EquipmentViewModel {
      id: string;
      equipment: string;
      quantity: number;
      rentalLength: number;
      rateType: RateType;
      rentalRate: number;
      initialTotal: number;
      tax: number;
      overhead: number;
      markup: number;
      adjustedTotal: number;
      delete: boolean;
    }
    foo = new EquipMock();
    foo.id = '123';
    foo.estimateId = '111';
    foo.equipmentInitialCost = 1;
    foo.equipmentTotalCost = 2;
    foo.equipmentList = new Array<EqplistMock>();
    foo.equipmentList.push({
      id: '123',
      equipment: '123',
      quantity: 1,
      rentalLength: 2,
      rateType: RateType.Weekly,
      rentalRate: 2,
      initialTotal: 2,
      tax: 2,
      overhead: 2,
      markup: 2,
      adjustedTotal: 2,
      delete: true
    });
    component.equipmentPayloadModel = foo;
    foo.equipmentList[0].tax = 3;
    component.equipmentPayloadModel = foo;
    expect(component.equipmentPayloadModel.equipmentList[0].tax).toBe(2);

    foo.equipmentList[0].overhead = 3;
    component.equipmentPayloadModel = foo;
    expect(component.equipmentPayloadModel.equipmentList[0].overhead).toBe(2);

    foo.equipmentList[0].markup = 3;
    
    component.equipmentPayloadModel = foo;
    expect(component.equipmentPayloadModel.equipmentList[0].overhead).toBe(2);

    foo.equipmentList[0].initialTotal = 3;
    component.equipmentPayloadModel = foo;
    
    foo.equipmentList[0].initialTotal = 3;
    component.equipmentPayloadModel = foo;
    expect(component._equipmentPayloadModel.equipmentList[0].initialTotal).toBe(3);
    expect(component.equipmentPayloadModel.equipmentList[0].initialTotal).toBe(3);

    foo.equipmentList[0].adjustedTotal = 3;
    component.equipmentPayloadModel = foo;
    expect(component._equipmentPayloadModel.equipmentList[0].adjustedTotal).toBe(3);
    expect(component.equipmentPayloadModel.equipmentList[0].adjustedTotal).toBe(3);
  });
 
  describe('ngAfterViewInit', () => {
    it('should hide `tax` column for UK license', () => {
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledWith("tax", "visible", false);
    });

    it('should hide `overhead` column for UK license', () => {
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledWith("overhead", "visible", false);
    });

    it('should NOT hide `overhead` and `tax` columns for US license', () => {

      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      spyOnProperty(licenseFacade, "isUkLicenseFlag$").and.returnValue(of(false));

      fixture = TestBed.createComponent(EquipmenttabComponent);
      component = fixture.componentInstance;       
      
      component.equipmentPayloadModel = foo;    
      component.equipmentPayloadModel.equipmentList = foo.equipmentList;         
      component.dataGrid = <any>{ instance: { 
          columnOption: jasmine.createSpy('columnOption'),
        }
      };
      fixture.detectChanges();

      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(0);
    });
  });

  it('should ONLY specify a placeholder value for the equipment item description field', () => {

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.equipmentPayloadModel = <any>{}

    // Act
    const equipmentEditEvent = { dataField: 'equipment', editorOptions: { placeholder: '' } };
    subject.onEditorPreparing(equipmentEditEvent);

    const otherEditEvent = { dataField: 'other', editorOptions: { placeholder: '' } };
    subject.onEditorPreparing(otherEditEvent);

    // Assert
    expect(equipmentEditEvent.editorOptions.placeholder).toEqual('Enter a description');
    expect(otherEditEvent.editorOptions.placeholder).toEqual('');
  });

  it('should add a new item with default values when the "add equipment" button is clicked', () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.equipmentPayloadModel = <any>{}
    subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow') } }

    // Act
    subject.addEquipment();

    const newRowArgs = { data: {} }
    subject.onInitNewRow(newRowArgs);

    // Assert
    expect(subject.dataGrid.instance.addRow).toHaveBeenCalled();

    expect(newRowArgs).toEqual({
      data: {
        id: null, quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
        initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: false
      }
    });
  });

  it('should emit an updated equipment list when a new item is added', () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.equipmentPayloadModel = <any>{
      equipmentList: [
        { id: 1, quantity: 1 },
        {
          id: null, quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
          initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: false
        }
      ]
    };

    const emitSpy = jasmine.createSpy('emit')
    subject.saveEquipment = <any>{ emit: emitSpy };

    // Act
    const newEquipmentArgs = {
      data: {
        id: null, quantity: 1, rentalLength: 2, rateType: RateType.Daily, rentalRate: 3,
        initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal: 8, delete: false
      }
    }
    subject.onRowInserted(newEquipmentArgs);

    // Assert
    expect(emitSpy.calls.argsFor(0)[0]).toEqual({
      equipmentList: [
        { id: 1, quantity: 1 },
        {
          id: null, quantity: 1, rentalLength: 2, rateType: RateType.Daily, rentalRate: 3,
          initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal: 8, delete: false
        }
      ]
    });
  });

  it('should emit an updated equipment list when an item is modified', () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.equipmentPayloadModel = <any>{
      equipmentList: [
        {
          id: 1, quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
          initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: false
        }
      ]
    };

    const emitSpy = jasmine.createSpy('emit')
    subject.saveEquipment = <any>{ emit: emitSpy };

    // Act
    const updateEquipmentArgs = {
      oldData: {
        id: 1, quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
        initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: false
      },
      newData: {
        id: 1, quantity: 1, rentalLength: 2, rateType: RateType.Daily, rentalRate: 3,
        initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal: 8, delete: false
      }
    }
    subject.onRowUpdating(updateEquipmentArgs);

    // Assert
    expect(emitSpy.calls.argsFor(0)[0]).toEqual({
      equipmentList: [
        {
          id: 1, quantity: 1, rentalLength: 2, rateType: RateType.Daily, rentalRate: 3,
          initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal: 8, delete: false
        }
      ]
    });
  });

  it('should remove the item from the grid when deleting a new item', () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { cancelEditData: jasmine.createSpy('cancelEditData') } }

    const deleteArgs = { row: { inserted: true } };
    subject.deleteRow(deleteArgs);

    expect(subject.dataGrid.instance.cancelEditData).toHaveBeenCalled();
  });
});