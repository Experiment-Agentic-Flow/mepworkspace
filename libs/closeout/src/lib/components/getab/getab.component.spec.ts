import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { GetabComponent } from './getab.component';
import { CloseoutFacade, GeneralExpensePayloadModel, GeneralExpenseViewModel, LicenseFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';

describe('GetabComponent', () => {
  let component: GetabComponent;
  let fixture: ComponentFixture<GetabComponent>;

  const licenseFacadeStub = <any> {
    get isUkLicenseFlag$() {
      return of(true);
    }
  }


  beforeEach(async(() => {
    const closeoutFacade = <any>{
      get generalExpense$() {
        return of();
      }
    };

    TestBed.configureTestingModule({
      declarations: [GetabComponent],
      imports: [DevextremeTestDoublesModule],
      providers: [
        GetabComponent,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
      ]
    })
      .compileComponents();
  }));


  beforeEach(() => {
    fixture = TestBed.createComponent(GetabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should populate the datasource for ge grid on init', () => {

    const closeoutFacade = TestBed.get(CloseoutFacade);
    const geListVar = [{ id: 'geList 1' }];
    const ge = { id: 'ge 1', equipmenetList: geListVar };
    const closeoutFacadeSpy = spyOnProperty(closeoutFacade, 'generalExpense$').and.returnValue(of(ge));

    const subject: GetabComponent = TestBed.get(GetabComponent);

    subject.ngOnInit();
    expect(closeoutFacadeSpy).toHaveBeenCalled();
    expect(subject.updatedGeneralExpensePayload.id.startsWith('ge 1'));
  });


  it('should call deleteRow when deleteRow is clicked', () => {
    const subject: GetabComponent = TestBed.get(GetabComponent);
    spyOn(subject, 'dataSourceDeleting').and.callFake(() => { });
    const data = { row: { rowIndex: 1 } };
    subject.deleteRow(data);
    expect(subject.dataSourceDeleting).toHaveBeenCalled();
  });


  it('should focus onEditorPreparing', () => {
    const e = { parentType: 'dataRow', editorOptions: {} };
    const subject: GetabComponent = TestBed.get(GetabComponent);

    spyOn(subject, 'onEditorPreparing');
    subject.onEditorPreparing('any');
    expect(subject.onEditorPreparing).toHaveBeenCalled();


  });

  it('should allow integers on keyPress', () => {
    const subject: GetabComponent = TestBed.get(GetabComponent);
    spyOn(subject, 'onKeyPress').and.callFake(() => { });
    const e = { event: { keyCode: 46 } };
    subject.onKeyPress(e);
    expect(subject.onKeyPress).toHaveBeenCalled();
  });



it('should emit', () => {
    const subject: GetabComponent = TestBed.get(GetabComponent);

    class GepMock implements GeneralExpensePayloadModel {
      id: string;
      estimateId: string;
      generalExpenseList: GeneralExpenseViewModel[];
      generalExpenseInitialCost: number;
      generalExpenseTotalCost: number;

    }

const foo = new GepMock();
    class GelistMock implements GeneralExpenseViewModel{
      id: string;      estimateId: string;
      generalExpense: string;
      quantity: number;
      cost: number;
      initialTotal: number;
      tax: number;
      overhead: number;
      markup: number;
      adjustedTotal: number;
      delete: boolean;
    }
    foo.generalExpenseList = new Array<GelistMock>();
    const spy = spyOn(subject.saveGeneralExpense, 'emit');
    subject.updatedGeneralExpensePayload = new GepMock();
    subject.updatedGeneralExpensePayload.generalExpenseList = new Array<GelistMock>();

    subject.addGeneralExpense();

    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  })

  it('should handle dataSourceDeleting', ()=>{
    class GepMock implements GeneralExpensePayloadModel {
      id: string;
      estimateId: string;
      generalExpenseList: GeneralExpenseViewModel[];
      generalExpenseInitialCost: number;
      generalExpenseTotalCost: number;

    }

    class GelistMock implements GeneralExpenseViewModel{
      id: string;
      estimateId: string;
      generalExpense: string;
      quantity: number;
      cost: number;
      initialTotal: number;
      tax: number;
      overhead: number;
      markup: number;
      adjustedTotal: number;
      delete: boolean;
    }
    const spy = spyOn(component.saveGeneralExpense, 'emit');
    component.updatedGeneralExpensePayload = new GepMock();
    component.updatedGeneralExpensePayload.generalExpenseList  = new Array<GelistMock>();
    component.updatedGeneralExpensePayload.generalExpenseList.push({
      id: '123' ,
      generalExpense: '123',
      quantity: 1,
      cost: 1,
      initialTotal:2,
      tax: 2,
      overhead: 2,
      markup: 2,
      adjustedTotal: 2,
      delete: true
    });

    component.dataSourceDeleting(0);
    expect(spy).toHaveBeenCalled();
  })



  it('should emit save of general expense payload when the generalExpense value is changed in the grid', () => {
    const subject: GetabComponent = TestBed.get(GetabComponent);
    class GepMock implements GeneralExpensePayloadModel {
      id: string;
      estimateId: string;
      generalExpenseList: GeneralExpenseViewModel[];
      generalExpenseInitialCost: number;
      generalExpenseTotalCost: number;

    }

    const foo = new GepMock();
    class GelistMock implements GeneralExpenseViewModel{
      id: string;
      generalExpense: string;
      quantity: number;
      cost: number;
      initialTotal: number;
      tax: number;
      overhead: number;
      markup: number;
      adjustedTotal: number;
      delete: boolean;
    }
    foo.generalExpenseList = new Array<GelistMock>();

    subject.updatedGeneralExpensePayload = foo;
    subject.updatedGeneralExpensePayload.generalExpenseList = foo.generalExpenseList;

    const spy = spyOn(subject.saveGeneralExpense, 'emit');

    subject.updatedGeneralExpensePayload.generalExpenseList = new Array<GelistMock>();
    subject.updatedGeneralExpensePayload.generalExpenseList.push({
      id: 'id' ,
      generalExpense: 'Fork Lifts',
      quantity: 1,
      cost: 1,
      initialTotal:2,
      tax: 2,
      overhead: 2,
      markup: 2,
      adjustedTotal: 2,
      delete: true
    });
    const update = { generalExpense: 'Fork Lifts' };
    subject.dataSourceUpdating('id', update);
    const key = 'id';

    const geListIndex = subject.updatedGeneralExpensePayload.generalExpenseList.findIndex(x => x.id === key);
    subject.updatedGeneralExpensePayload.generalExpenseList[geListIndex].generalExpense = update.generalExpense;
    Object.keys(update)[0] = 'generalExpense';

    expect(spy).toHaveBeenCalledWith(subject.updatedGeneralExpensePayload);

  })

  it('should emit save of general expense payload when the quantity value is changed in the grid', () => {
    const subject: GetabComponent = TestBed.get(GetabComponent);
    class GepMock implements GeneralExpensePayloadModel {
      id: string;
      estimateId: string;
      generalExpenseList: GeneralExpenseViewModel[];
      generalExpenseInitialCost: number;
      generalExpenseTotalCost: number;

    }

    const foo = new GepMock();
    class GelistMock implements GeneralExpenseViewModel{
      id: string;
      generalExpense: string;
      quantity: number;
      cost: number;
      initialTotal: number;
      tax: number;
      overhead: number;
      markup: number;
      adjustedTotal: number;
      delete: boolean;
    }
    foo.generalExpenseList = new Array<GelistMock>();

    subject.updatedGeneralExpensePayload = foo;
    subject.updatedGeneralExpensePayload.generalExpenseList = foo.generalExpenseList;

    const spy = spyOn(subject.saveGeneralExpense, 'emit');

    subject.updatedGeneralExpensePayload.generalExpenseList = new Array<GelistMock>();
    subject.updatedGeneralExpensePayload.generalExpenseList.push({
      id: 'id' ,
      generalExpense: 'Fork Lifts',
      quantity: 1,
      cost: 1,
      initialTotal:2,
      tax: 2,
      overhead: 2,
      markup: 2,
      adjustedTotal: 2,
      delete: true
    });
    const update = { quantity: 1};
    subject.dataSourceUpdating('id', update);
    const key = 'id';

    const geListIndex = subject.updatedGeneralExpensePayload.generalExpenseList.findIndex(x => x.id === key);
    subject.updatedGeneralExpensePayload.generalExpenseList[geListIndex].quantity = update.quantity;
    Object.keys(update)[0] = 'quantity';

    expect(spy).toHaveBeenCalledWith(subject.updatedGeneralExpensePayload);

  })

  it('should emit save of general expense payload when the cost value is changed in the grid', () => {
    const subject: GetabComponent = TestBed.get(GetabComponent);
    class GepMock implements GeneralExpensePayloadModel {
      id: string;
      estimateId: string;
      generalExpenseList: GeneralExpenseViewModel[];
      generalExpenseInitialCost: number;
      generalExpenseTotalCost: number;

    }

    const foo = new GepMock();
    class GelistMock implements GeneralExpenseViewModel{
      id: string;
      generalExpense: string;
      quantity: number;
      cost: number;
      initialTotal: number;
      tax: number;
      overhead: number;
      markup: number;
      adjustedTotal: number;
      delete: boolean;
    }
    foo.generalExpenseList = new Array<GelistMock>();

    subject.updatedGeneralExpensePayload = foo;
    subject.updatedGeneralExpensePayload.generalExpenseList = foo.generalExpenseList;

    const spy = spyOn(subject.saveGeneralExpense, 'emit');

    subject.updatedGeneralExpensePayload.generalExpenseList = new Array<GelistMock>();
    subject.updatedGeneralExpensePayload.generalExpenseList.push({
      id: 'id' ,
      generalExpense: 'Fork Lifts',
      quantity: 1,
      cost: 1,
      initialTotal:2,
      tax: 2,
      overhead: 2,
      markup: 2,
      adjustedTotal: 2,
      delete: true
    });
    const update = { cost: 1};
    subject.dataSourceUpdating('id', update);
    const key = 'id';

    const geListIndex = subject.updatedGeneralExpensePayload.generalExpenseList.findIndex(x => x.id === key);
    subject.updatedGeneralExpensePayload.generalExpenseList[geListIndex].cost = update.cost;
    Object.keys(update)[0] = 'cost';

    expect(spy).toHaveBeenCalledWith(subject.updatedGeneralExpensePayload);

  })

  it('should emit save of general expense payload when the tax value is changed in the grid', () => {
    const subject: GetabComponent = TestBed.get(GetabComponent);
    class GepMock implements GeneralExpensePayloadModel {
      id: string;
      estimateId: string;
      generalExpenseList: GeneralExpenseViewModel[];
      generalExpenseInitialCost: number;
      generalExpenseTotalCost: number;

    }

    const foo = new GepMock();
    class GelistMock implements GeneralExpenseViewModel{
      id: string;
      generalExpense: string;
      quantity: number;
      cost: number;
      initialTotal: number;
      tax: number;
      overhead: number;
      markup: number;
      adjustedTotal: number;
      delete: boolean;
    }
    foo.generalExpenseList = new Array<GelistMock>();

    subject.updatedGeneralExpensePayload = foo;
    subject.updatedGeneralExpensePayload.generalExpenseList = foo.generalExpenseList;

    const spy = spyOn(subject.saveGeneralExpense, 'emit');

    subject.updatedGeneralExpensePayload.generalExpenseList = new Array<GelistMock>();
    subject.updatedGeneralExpensePayload.generalExpenseList.push({
      id: 'id' ,
      generalExpense: 'Fork Lifts',
      quantity: 1,
      cost: 1,
      initialTotal:2,
      tax: 2,
      overhead: 2,
      markup: 2,
      adjustedTotal: 2,
      delete: true
    });
    const update = { tax: 2};
    subject.dataSourceUpdating('id', update);
    const key = 'id';

    const geListIndex = subject.updatedGeneralExpensePayload.generalExpenseList.findIndex(x => x.id === key);
    subject.updatedGeneralExpensePayload.generalExpenseList[geListIndex].tax = update.tax;
    Object.keys(update)[0] = 'tax';

    expect(spy).toHaveBeenCalledWith(subject.updatedGeneralExpensePayload);

  })

  it('should emit save of general expense payload when the overhead value is changed in the grid', () => {
    const subject: GetabComponent = TestBed.get(GetabComponent);
    class GepMock implements GeneralExpensePayloadModel {
      id: string;
      estimateId: string;
      generalExpenseList: GeneralExpenseViewModel[];
      generalExpenseInitialCost: number;
      generalExpenseTotalCost: number;

    }

    const foo = new GepMock();
    class GelistMock implements GeneralExpenseViewModel{
      id: string;
      generalExpense: string;
      quantity: number;
      cost: number;
      initialTotal: number;
      tax: number;
      overhead: number;
      markup: number;
      adjustedTotal: number;
      delete: boolean;
    }
    foo.generalExpenseList = new Array<GelistMock>();

    subject.updatedGeneralExpensePayload = foo;
    subject.updatedGeneralExpensePayload.generalExpenseList = foo.generalExpenseList;

    const spy = spyOn(subject.saveGeneralExpense, 'emit');

    subject.updatedGeneralExpensePayload.generalExpenseList = new Array<GelistMock>();
    subject.updatedGeneralExpensePayload.generalExpenseList.push({
      id: 'id' ,
      generalExpense: 'Fork Lifts',
      quantity: 1,
      cost: 1,
      initialTotal:2,
      tax: 2,
      overhead: 2,
      markup: 2,
      adjustedTotal: 2,
      delete: true
    });
    const update = { overhead: 2};
    subject.dataSourceUpdating('id', update);
    const key = 'id';

    const geListIndex = subject.updatedGeneralExpensePayload.generalExpenseList.findIndex(x => x.id === key);
    subject.updatedGeneralExpensePayload.generalExpenseList[geListIndex].overhead = update.overhead;
    Object.keys(update)[0] = 'overhead';

    expect(spy).toHaveBeenCalledWith(subject.updatedGeneralExpensePayload);

  })

  it('should emit save of general expense payload when the markup value is changed in the grid', () => {
    const subject: GetabComponent = TestBed.get(GetabComponent);
    class GepMock implements GeneralExpensePayloadModel {
      id: string;
      estimateId: string;
      generalExpenseList: GeneralExpenseViewModel[];
      generalExpenseInitialCost: number;
      generalExpenseTotalCost: number;

    }

    const foo = new GepMock();
    class GelistMock implements GeneralExpenseViewModel{
      id: string;
      generalExpense: string;
      quantity: number;
      cost: number;
      initialTotal: number;
      tax: number;
      overhead: number;
      markup: number;
      adjustedTotal: number;
      delete: boolean;
    }
    foo.generalExpenseList = new Array<GelistMock>();

    subject.updatedGeneralExpensePayload = foo;
    subject.updatedGeneralExpensePayload.generalExpenseList = foo.generalExpenseList;

    const spy = spyOn(subject.saveGeneralExpense, 'emit');

    subject.updatedGeneralExpensePayload.generalExpenseList = new Array<GelistMock>();
    subject.updatedGeneralExpensePayload.generalExpenseList.push({
      id: 'id' ,
      generalExpense: 'Fork Lifts',
      quantity: 1,
      cost: 1,
      initialTotal:2,
      tax: 2,
      overhead: 2,
      markup: 2,
      adjustedTotal: 2,
      delete: true
    });
    const update = { markup: 2};
    subject.dataSourceUpdating('id', update);
    const key = 'id';

    const geListIndex = subject.updatedGeneralExpensePayload.generalExpenseList.findIndex(x => x.id === key);
    subject.updatedGeneralExpensePayload.generalExpenseList[geListIndex].markup = update.markup;
    Object.keys(update)[0] = 'markup';

    expect(spy).toHaveBeenCalledWith(subject.updatedGeneralExpensePayload);

  })

  //retired this method but keeping for reference
  // it('should change cell background color with onCellPrepared call', () => {
  //   var fakeEl = {
  //     rowType: 'data',
  //     column: { dataField: 'initialTotal' },
  //     cellElement: { bgColor: '#000000' }
  //   };

  //   component.onCellPrepared(fakeEl);
  //   expect(fakeEl.cellElement.bgColor).toEqual('#f7f8fa');

  //   var fakeEl2 = {
  //     rowType: 'data',
  //     column: { dataField: 'adjustedTotal' },
  //     cellElement: { bgColor: '#000000' }
  //   };

  //   component.onCellPrepared(fakeEl2);
  //   expect(fakeEl2.cellElement.bgColor).toEqual('#f7f8fa');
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
        keyCode : 14, // Random number not 46 (46 is delete/decimal)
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

  describe('onContentReady', () => {
    it('should hide "Tax" column for UK license', () => {
      const subject = TestBed.get(GetabComponent);

      subject.generalExpenseDataGrid = <any> { instance:
      {
        columnOption: jasmine.createSpy('columnOption'),
        totalCount: jasmine.createSpy('totalCount')}
      };

      subject.onContentReady("arg");

      expect(subject.generalExpenseDataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(subject.generalExpenseDataGrid.instance.columnOption).toHaveBeenCalledWith("tax", "visible", false);
    });

    it('should hide "Overhead" column for UK license', () => {
      const subject = TestBed.get(GetabComponent);

      subject.generalExpenseDataGrid = <any> { instance:
      {
        columnOption: jasmine.createSpy('columnOption'),
        totalCount: jasmine.createSpy('totalCount')}
      };

      subject.onContentReady("arg");

      expect(subject.generalExpenseDataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(subject.generalExpenseDataGrid.instance.columnOption).toHaveBeenCalledWith("overhead", "visible", false);
    });

    it('should display "Tax" and "Overhead" columns for US license', () => {
      const licenseFacade = TestBed.get(LicenseFacade);
      spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.returnValue(of(false));

      fixture = TestBed.createComponent(GetabComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.generalExpenseDataGrid = <any> { instance:
      {
        columnOption: jasmine.createSpy('columnOption'),
        totalCount: jasmine.createSpy('totalCount')}
      };

      expect(component.generalExpenseDataGrid.instance.columnOption).toHaveBeenCalledTimes(0);
    });
  });
});

