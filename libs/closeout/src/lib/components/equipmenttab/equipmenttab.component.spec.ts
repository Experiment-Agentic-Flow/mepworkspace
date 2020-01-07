import { EquipmentViewModel, NewEquipmentViewModel } from './../../../../../persist/src/lib/+state/closeout/models/equipment';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { EquipmenttabComponent } from './equipmenttab.component';
import { of } from 'rxjs';
import { CloseoutFacade, EquipmentPayloadModel, RateType, LicenseFacade } from '@hcworkspace/persist';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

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

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false
    },
    langChanges$: of()
  }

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
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        EquipmenttabComponent,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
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
    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    subject.equipmentPayloadModel = foo;
    subject.equipmentPayloadModel.equipmentList = foo.equipmentList;
    subject.ngOnInit();
    expect(subject.equipmentPayloadModel.equipmentList).toBeTruthy();
  });

  it('should call deleteRow when deleteRow is clicked', () => {
    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    const spy = spyOn(subject, 'dataSourceDeleting').and.callFake(() => { });
    const data = { row: { rowIndex: 1, key: { id: 'id-1'} } };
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

  it('should emit', () => {
    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    const translocoService: TranslocoService = TestBed.get(TranslocoService);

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
    const translateSpy = spyOn(translocoService, 'translate');

    subject.equipmentPayloadModel = new EquipMock();
    subject.equipmentPayloadModel.equipmentList = new Array<EqplistMock>();

    subject.addEquipment();

    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
    expect(translateSpy).toHaveBeenCalledTimes(1);
  })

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
      oldData: { quantity: 1
      },
      newData: {  quantity: 2
      }
    };

    const spyOnRowUpdating =  spyOn(subject, 'onRowUpdating').and.callThrough();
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

  it('should call onContentReady', async () => {

    // Arrange
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const e = { event: {} };
    component = fixture.componentInstance;
    component.equipmentPayloadModel = foo;
    component.equipmentPayloadModel.equipmentList = foo.equipmentList;
    component.gridRowLength = 4;
    component.added = true;

    component.dataGrid = <any>{ instance: { totalCount() {}, getCellElement() {},  focus() {}, editCell() {},  columnOption() {}}    };

    const conentReadySpy =  spyOn(component, 'onContentReady').and.callThrough();

    // Act
    component.onContentReady(e);
    fixture.detectChanges();
    // Assert
    expect(conentReadySpy).toHaveBeenCalled();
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
    it('should hide tax column for UK license', () => {
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledWith("tax", "visible", false);
    });

    it('should hide overhead column for UK license', () => {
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
});
