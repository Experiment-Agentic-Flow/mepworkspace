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
  beforeEach(async(() => {

    const closeoutFacade = <any>{
      get equipment$() {
        return of();
      }
    };
  
    const licenseFacadeStub = <any> {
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
    component.dataGrid = <any>{ instance: { 
      columnOption: jasmine.createSpy('columnOption')
      }
    };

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

  
   
    fixture.detectChanges();
  });

  it('should be created', () => {

    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    expect(subject).toBeTruthy();
  });


  //retired this method but keeping here for reference
  // it('should call change color onCellPrepared', () => {

  //   const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
  //   const spy = spyOn(subject, 'onCellPrepared').and.callFake(() => { });
  //   let e = { rowType: 'data', column: { dataField: 'initialTotal' }, cellElement: { bgColor: '#f7f8fa' } };
  //   subject.onCellPrepared(e);
  //   expect(e.cellElement.bgColor).toBe('#f7f8fa');
  //   expect(spy).toHaveBeenCalled();

  // });

  it('should populate the datasource for equipmenet grid on init', () => {

    const closeoutFacade = TestBed.get(CloseoutFacade);
    const equipmenetListVar = [{ id: 'equipmentList 1' }];
    const equipment = { id: 'equipment 1', equipmenetList: equipmenetListVar };
    const closeoutFacadeSpy = spyOnProperty(closeoutFacade, 'equipment$').and.returnValue(of(equipment));

    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);

    subject.ngOnInit();
    expect(closeoutFacadeSpy).toHaveBeenCalled();
    expect(subject.updatedEquipmentPayload.id.startsWith('equipment 1'));
  });

  it('should call deleteRow when deleteRow is clicked', () => {
    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    const spy = spyOn(subject, 'dataSourceDeleting').and.callFake(() => { });
    const data = { row: { rowIndex: 1, key: 'id-1' } };
    subject.deleteRow(data);
    expect(subject.dataSourceDeleting).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith('id-1');
  });

  it('should handle dataSourceDeleting', () => {
    class EquipMock implements EquipmentPayloadModel {
      id: string;
      estimateId: string;     
      equipmentList: EquipmentViewModel[];
      equipmentInitialCost: number;
      equipmentTotalCost: number;
    }

    const foo = new EquipMock();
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
    const spy = spyOn(component.saveEquipment, 'emit');
    component.updatedEquipmentPayload = new EquipMock();
    component.updatedEquipmentPayload.equipmentList = new Array<EqplistMock>();
    component.updatedEquipmentPayload.equipmentList.push({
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

  it('should emit', () => {
    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);

    class EquipMock implements EquipmentPayloadModel {
      id: string; estimateId: string;
      equipmentList: EquipmentViewModel[];
      equipmentInitialCost: number;
      equipmentTotalCost: number;
    }

    const foo = new EquipMock();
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


    foo.equipmentList = new Array<EqplistMock>();
    const spy = spyOn(subject.saveEquipment, 'emit');
    subject.updatedEquipmentPayload = new EquipMock();
    subject.updatedEquipmentPayload.equipmentList = new Array<EqplistMock>();

    subject.addEquipment();

    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  })

  //dataSourceUpdating
  xit('should handle  dataSourceUpdating', () => {

    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    class EquipMock implements EquipmentPayloadModel {
      id: string;
      estimateId: string;
      equipmentList: EquipmentViewModel[];
      equipmentInitialCost: number;
      equipmentTotalCost: number;
    }

    const foo = new EquipMock();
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


    foo.equipmentList = new Array<EqplistMock>();
    component.updatedEquipmentPayload = new EquipMock();
    component.updatedEquipmentPayload.equipmentList = foo.equipmentList;

    // const equipString = 'equipment';
    //UpdatablePropertyNamesEquipment = 'equipment';
    //const update: Partial<Pick<EquipmentViewModel, UpdatablePropertyNamesEquipment>> = new EqplistMock(), equipString = 'equipment';

    const spy = spyOn(component.saveEquipment, 'emit');
    //component.dataSourceUpdating('123', update);
    //const key = '123';
    //component.updatedEquipmentPayload.equipmentList = new Array<EqplistMock>();
    //const equipmentListIndex = component.updatedEquipmentPayload.equipmentList.findIndex(x => x.id === key);
    //component.updatedEquipmentPayload.equipmentList[equipmentListIndex].equipment = update.equipment;
    const eventData = {
      oldData: {
        method() { }
      },
      newData: {
        method() { }
      }
    };

    spyOn(component, 'onRowUpdating').and.returnValue();
    spyOn(component, 'consolidateChanges').and.callFake(() => { })
    subject.onRowUpdating(eventData);
    subject.consolidateChanges(eventData.oldData, eventData.newData);
    expect(spy).toHaveBeenCalled();
  })

  it('should emit save of equipment payload when the equipment value is changed in the grid', () => {
    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
 
    class EquipMock implements EquipmentPayloadModel {
      id: string;
      estimateId: string;
      equipmentList: EquipmentViewModel[];
      equipmentInitialCost: number;
      equipmentTotalCost: number;
    }

    const foo = new EquipMock();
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
    foo.equipmentList = new Array<EqplistMock>();
   
    subject.updatedEquipmentPayload = foo;
    subject.updatedEquipmentPayload.equipmentList = foo.equipmentList;

  

    subject.updatedEquipmentPayload.equipmentList = new Array<EqplistMock>();
    subject.updatedEquipmentPayload.equipmentList.push({
      id: 'id',
      equipment: 'Fork Lifts',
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
    const update = { quantity: 2 };
    const eventData = {
      oldData: { quantity: 1
      },
      newData: {  quantity: 2
      }
    };

     // const eventData = <any>{}
    //fixture.detectChanges();
    // const spy = spyOn(subject.saveEquipment, 'emit');
   
    const spyOnRowUpdating =  spyOn(subject, 'onRowUpdating').and.callFake(() => { });
    const spyconsolidateChanges = spyOn(subject, 'consolidateChanges').and.callFake(() => { });
    const spy = spyOn(subject.saveEquipment, 'emit');
    
    const key = 'id';

    const equipmentListIndex = subject.updatedEquipmentPayload.equipmentList.findIndex(x => x.id === key);
    subject.updatedEquipmentPayload.equipmentList[equipmentListIndex].quantity = update.quantity;
    //Object.keys(update)[0] = 'quantity';

    subject.onRowUpdating(eventData);
    subject.consolidateChanges(eventData.oldData, eventData.newData);

    expect(spy).toHaveBeenCalledWith(subject.updatedEquipmentPayload);
    expect(spyOnRowUpdating).toHaveBeenCalled();
    //expect(spyconsolidateChanges).toHaveBeenCalled();

  })

  it('should emit save of equipment payload when the quantity value is changed in the grid', () => {
    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    class EquipMock implements EquipmentPayloadModel {
      id: string;
      estimateId: string;
      equipmentList: EquipmentViewModel[];
      equipmentInitialCost: number;
      equipmentTotalCost: number;
    }

    const foo = new EquipMock();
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
    foo.equipmentList = new Array<EqplistMock>();

    subject.updatedEquipmentPayload = foo;
    subject.updatedEquipmentPayload.equipmentList = foo.equipmentList;

    const spy = spyOn(subject.saveEquipment, 'emit');

    subject.updatedEquipmentPayload.equipmentList = new Array<EqplistMock>();
    subject.updatedEquipmentPayload.equipmentList.push({
      id: 'id',
      equipment: 'Fork Lifts',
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
    const update = { quantity: 1 };
    //subject.dataSourceUpdating('id', update);
    const key = 'id';

    const equipmentListIndex = subject.updatedEquipmentPayload.equipmentList.findIndex(x => x.id === key);
    subject.updatedEquipmentPayload.equipmentList[equipmentListIndex].quantity = update.quantity;
    Object.keys(update)[0] = 'quantity';

    expect(spy).toHaveBeenCalledWith(subject.updatedEquipmentPayload);

  })

  it('should emit save of equipment payload when the rentalLength value is changed in the grid', () => {
    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    class EquipMock implements EquipmentPayloadModel {
      id: string;
      estimateId: string;
      equipmentList: EquipmentViewModel[];
      equipmentInitialCost: number;
      equipmentTotalCost: number;
    }

    const foo = new EquipMock();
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
    foo.equipmentList = new Array<EqplistMock>();

    subject.updatedEquipmentPayload = foo;
    subject.updatedEquipmentPayload.equipmentList = foo.equipmentList;

    const spy = spyOn(subject.saveEquipment, 'emit');

    subject.updatedEquipmentPayload.equipmentList = new Array<EqplistMock>();
    subject.updatedEquipmentPayload.equipmentList.push({
      id: 'id',
      equipment: 'Fork Lifts',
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
    const update = { rentalLength: 2 };
    //subject.dataSourceUpdating('id', update);
    const key = 'id';

    const equipmentListIndex = subject.updatedEquipmentPayload.equipmentList.findIndex(x => x.id === key);
    subject.updatedEquipmentPayload.equipmentList[equipmentListIndex].quantity = update.rentalLength;
    Object.keys(update)[0] = 'rentalLength';

    expect(spy).toHaveBeenCalledWith(subject.updatedEquipmentPayload);

  })

  it('should emit save of equipment payload when the rateType value is changed in the grid', () => {
    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    class EquipMock implements EquipmentPayloadModel {
      id: string;
      estimateId: string;
      equipmentList: EquipmentViewModel[];
      equipmentInitialCost: number;
      equipmentTotalCost: number;
    }

    const foo = new EquipMock();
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
    foo.equipmentList = new Array<EqplistMock>();

    subject.updatedEquipmentPayload = foo;
    subject.updatedEquipmentPayload.equipmentList = foo.equipmentList;

    const spy = spyOn(subject.saveEquipment, 'emit');

    subject.updatedEquipmentPayload.equipmentList = new Array<EqplistMock>();
    subject.updatedEquipmentPayload.equipmentList.push({
      id: 'id',
      equipment: 'Fork Lifts',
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
    const update = { rateType: RateType.Weekly };
    //subject.dataSourceUpdating('id', update);
    const key = 'id';

    const equipmentListIndex = subject.updatedEquipmentPayload.equipmentList.findIndex(x => x.id === key);
    subject.updatedEquipmentPayload.equipmentList[equipmentListIndex].rateType = update.rateType;
    Object.keys(update)[0] = 'rateType';

    expect(spy).toHaveBeenCalledWith(subject.updatedEquipmentPayload);

  })

  it('should emit save of equipment payload when the rentalRate value is changed in the grid', () => {
    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    class EquipMock implements EquipmentPayloadModel {
      id: string;
      estimateId: string;
      equipmentList: EquipmentViewModel[];
      equipmentInitialCost: number;
      equipmentTotalCost: number;
    }

    const foo = new EquipMock();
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
    foo.equipmentList = new Array<EqplistMock>();

    subject.updatedEquipmentPayload = foo;
    subject.updatedEquipmentPayload.equipmentList = foo.equipmentList;

    const spy = spyOn(subject.saveEquipment, 'emit');

    subject.updatedEquipmentPayload.equipmentList = new Array<EqplistMock>();
    subject.updatedEquipmentPayload.equipmentList.push({
      id: 'id',
      equipment: 'Fork Lifts',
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
    const update = { rentalRate: 2 };
    //subject.dataSourceUpdating('id', update);
    const key = 'id';

    const equipmentListIndex = subject.updatedEquipmentPayload.equipmentList.findIndex(x => x.id === key);
    subject.updatedEquipmentPayload.equipmentList[equipmentListIndex].rentalRate = update.rentalRate;
    Object.keys(update)[0] = 'rentalRate';

    expect(spy).toHaveBeenCalledWith(subject.updatedEquipmentPayload);

  })

  it('should emit save of equipment payload when the tax value is changed in the grid', () => {
    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    class EquipMock implements EquipmentPayloadModel {
      id: string;
      estimateId: string;
      equipmentList: EquipmentViewModel[];
      equipmentInitialCost: number;
      equipmentTotalCost: number;
    }

    const foo = new EquipMock();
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
    foo.equipmentList = new Array<EqplistMock>();

    subject.updatedEquipmentPayload = foo;
    subject.updatedEquipmentPayload.equipmentList = foo.equipmentList;

    const spy = spyOn(subject.saveEquipment, 'emit');

    subject.updatedEquipmentPayload.equipmentList = new Array<EqplistMock>();
    subject.updatedEquipmentPayload.equipmentList.push({
      id: 'id',
      equipment: 'Fork Lifts',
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
    const update = { tax: 2 };
    //subject.dataSourceUpdating('id', update);
    const key = 'id';

    const equipmentListIndex = subject.updatedEquipmentPayload.equipmentList.findIndex(x => x.id === key);
    subject.updatedEquipmentPayload.equipmentList[equipmentListIndex].tax = update.tax;
    Object.keys(update)[0] = 'tax';

    expect(spy).toHaveBeenCalledWith(subject.updatedEquipmentPayload);

  })

  it('should emit save of equipment payload when the overhead value is changed in the grid', () => {
    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    class EquipMock implements EquipmentPayloadModel {
      id: string;
      estimateId: string;
      equipmentList: EquipmentViewModel[];
      equipmentInitialCost: number;
      equipmentTotalCost: number;
    }

    const foo = new EquipMock();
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
    foo.equipmentList = new Array<EqplistMock>();

    subject.updatedEquipmentPayload = foo;
    subject.updatedEquipmentPayload.equipmentList = foo.equipmentList;

    const spy = spyOn(subject.saveEquipment, 'emit');

    subject.updatedEquipmentPayload.equipmentList = new Array<EqplistMock>();
    subject.updatedEquipmentPayload.equipmentList.push({
      id: 'id',
      equipment: 'Fork Lifts',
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
    const update = { overhead: 2 };
    //subject.dataSourceUpdating('id', update);
    const key = 'id';

    const equipmentListIndex = subject.updatedEquipmentPayload.equipmentList.findIndex(x => x.id === key);
    subject.updatedEquipmentPayload.equipmentList[equipmentListIndex].overhead = update.overhead;
    Object.keys(update)[0] = 'overhead';

    expect(spy).toHaveBeenCalledWith(subject.updatedEquipmentPayload);

  })

  it('should emit save of equipment payload when the markup value is changed in the grid', () => {
    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    class EquipMock implements EquipmentPayloadModel {
      id: string;
      estimateId: string;
      equipmentList: EquipmentViewModel[];
      equipmentInitialCost: number;
      equipmentTotalCost: number;
    }

    const foo = new EquipMock();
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
    foo.equipmentList = new Array<EqplistMock>();

    subject.updatedEquipmentPayload = foo;
    subject.updatedEquipmentPayload.equipmentList = foo.equipmentList;

    const spy = spyOn(subject.saveEquipment, 'emit');

    subject.updatedEquipmentPayload.equipmentList = new Array<EqplistMock>();
    subject.updatedEquipmentPayload.equipmentList.push({
      id: 'id',
      equipment: 'Fork Lifts',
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
    const update = { markup: 2 };
    //subject.dataSourceUpdating('id', update);
    const key = 'id';

    const equipmentListIndex = subject.updatedEquipmentPayload.equipmentList.findIndex(x => x.id === key);
    subject.updatedEquipmentPayload.equipmentList[equipmentListIndex].overhead = update.markup;
    Object.keys(update)[0] = 'markup';

    expect(spy).toHaveBeenCalledWith(subject.updatedEquipmentPayload);

  })

   //retired this method but keeping for reference
  // it('should change cell background color with onCellPrepared call', () => {
  //   var fakeEl = {
  //     rowType: 'data',
  //     column: { dataField: 'adjustedTotal' },
  //     cellElement: { bgColor: '#000000' }
  //   };

  //   component.onCellPrepared(fakeEl);
  //   expect(fakeEl.cellElement.bgColor).toEqual('#f7f8fa');
  // });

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
        keyCode : 14, // Random number not 46 (46 is delete)
        preventDefault: function() {}
      }
    };
    spyOn(fakeEvent.event, 'preventDefault');
    component.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).not.toHaveBeenCalled();

    fakeEvent.event.keyCode = 46;
    component.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).toHaveBeenCalled();
  });
    
  describe('ngAfterViewInit', () => {
    it('should hide tax column for UK license', () => {  
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledWith("tax", "visible", false); 
    });

    it('should hide overhead column for UK license', () => {   
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledWith("overhead", "visible", false); 
    });

    fit('should NOT hide `overhead` and `tax` columns for US license', () => {  

      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      spyOnProperty(licenseFacade, "isUkLicenseFlag$").and.returnValue(of(false));   

      fixture = TestBed.createComponent(EquipmenttabComponent);
      component = fixture.componentInstance;       
      
      component.updatedEquipmentPayload = foo;             
      component.dataGrid = <any>{ instance: { 
          columnOption: jasmine.createSpy('columnOption'),
        } 
      };      
      fixture.detectChanges();

      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(0);
    });
  });
});