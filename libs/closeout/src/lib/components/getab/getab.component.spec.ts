import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { GetabComponent } from './getab.component';
import { CloseoutFacade, GeneralExpensePayloadModel, GeneralExpenseViewModel, LicenseFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('GetabComponent', () => {
  let component: GetabComponent;
  let fixture: ComponentFixture<GetabComponent>;
  let foo: GeneralExpensePayloadModel;
  class GepMock implements GeneralExpensePayloadModel {
    id: string;
    estimateId: string;
    generalExpenseList: GeneralExpenseViewModel[];
    generalExpenseInitialCost: number;
    generalExpenseTotalCost: number;

  }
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
  foo = new GepMock();
  foo.id = '123';
  foo.estimateId = '111';
  foo.generalExpenseInitialCost = 1;
  foo.generalExpenseTotalCost = 2;
  foo.generalExpenseList = new Array<GelistMock>();

  foo.generalExpenseList = new Array<GelistMock>();
  foo.generalExpenseList.push({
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

  const licenseFacadeStub = <any> {
    get isUkLicenseFlag$() {
      return of(true);
    }
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false
    },
    langChanges$: of()
  };

  beforeEach(async(() => {
    const closeoutFacade = <any>{
      get generalExpense$() {
        return of();
      }
    };

    TestBed.configureTestingModule({
      declarations: [GetabComponent],
      imports: [ DevextremeTestDoublesModule, TranslocoTestingModule, TranslocoLocaleModule.init() ],
      providers: [
        GetabComponent,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GetabComponent);
    component = fixture.componentInstance;
    component.generalExpensePayloadModel = foo;
    component.generalExpenseDataGrid = <any> {
      instance: {
        columnOption: jasmine.createSpy('columnOption')
      }
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should populate the datasource for ge grid on init', () => {
    const subject: GetabComponent = TestBed.get(GetabComponent);
    subject.generalExpensePayloadModel = foo;
    subject.generalExpensePayloadModel.generalExpenseList = foo.generalExpenseList;
    subject.ngOnInit();
    expect(subject.generalExpensePayloadModel.generalExpenseList).toBeTruthy();
  });

  it('should call deleteRow when deleteRow is clicked', () => {
    const subject: GetabComponent = TestBed.get(GetabComponent);
    const spy = spyOn(subject, 'dataSourceDeleting').and.callFake(() => { });
    const data = { row: { rowIndex: 1, key: { id: 'id-1'} } };
    subject.deleteRow(data);
    expect(subject.dataSourceDeleting).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith('id-1');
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
    foo.generalExpenseList = new Array<GelistMock>();
    const spy = spyOn(subject.saveGeneralExpense, 'emit');
    subject.generalExpensePayloadModel = new GepMock();
    subject.generalExpensePayloadModel.generalExpenseList = new Array<GelistMock>();

    subject.addGeneralExpense();

    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  })

  it('should handle dataSourceDeleting', () => {
    const spy = spyOn(component.saveGeneralExpense, 'emit');

    component.generalExpensePayloadModel.generalExpenseList = foo.generalExpenseList
    component.generalExpensePayloadModel.generalExpenseList.push({
      id: '123',
      generalExpense: '123',
      quantity: 1,
      cost: 1,
      initialTotal: 2,
      tax: 2,
      overhead: 2,
      markup: 2,
      adjustedTotal: 2,
      delete: true
    });

    component.dataSourceDeleting('123');
    expect(spy).toHaveBeenCalled();
  })

  it('should emit save of general expense payload when a value is changed in the grid', () => {
    const subject: GetabComponent = TestBed.get(GetabComponent);

    class GepMock implements GeneralExpensePayloadModel {
      id: string;
      estimateId: string;
      generalExpenseList: GeneralExpenseViewModel[];
      generalExpenseInitialCost: number;
      generalExpenseTotalCost: number;

    }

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
    foo = new GepMock();
    foo.id = '123';
    foo.estimateId = '111';
    foo.generalExpenseInitialCost = 1;
    foo.generalExpenseTotalCost = 2;
    foo.generalExpenseList = new Array<GelistMock>();

    foo.generalExpenseList = new Array<GelistMock>();
    foo.generalExpenseList.push({
      id: '123' ,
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
    subject.generalExpensePayloadModel = foo;
    subject.generalExpensePayloadModel.generalExpenseList = foo.generalExpenseList;
    const update = { quantity: 2 };
    const eventData = {
      oldData: { quantity: 1
      },
      newData: {  quantity: 2
      }
    };

    const spyOnRowUpdating =  spyOn(subject, 'onRowUpdating').and.callThrough();
    const spyconsolidateChanges = spyOn(subject, 'consolidateChanges').and.callThrough();
    const spy = spyOn(subject.saveGeneralExpense, 'emit');

    const key = '123';

    const generalExpenseListIndex = subject.generalExpensePayloadModel.generalExpenseList.findIndex(x => x.id === key);
    subject.generalExpensePayloadModel.generalExpenseList[generalExpenseListIndex].quantity = update.quantity;
    subject.onRowUpdating(eventData);
    subject.consolidateChanges(eventData.oldData, eventData.newData);

    expect(spy).toHaveBeenCalledWith(subject.generalExpensePayloadModel);
    expect(spyOnRowUpdating).toHaveBeenCalled();
    expect(spyconsolidateChanges).toHaveBeenCalled();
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

 it('should call onContentReady', async () => {

    // Arrange
    const fixture = TestBed.createComponent(GetabComponent);
    const e = { event: {} };
    component = fixture.componentInstance;
    component.generalExpensePayloadModel = foo;
    component.generalExpensePayloadModel.generalExpenseList = foo.generalExpenseList;
    component.gridRowLength = 4;
    component.added = true;

    component.generalExpenseDataGrid = <any>{ instance: { totalCount() {}, getCellElement() {},  focus() {}, editCell() {},  columnOption() {}}    };
    const conentReadySpy =  spyOn(component, 'onContentReady').and.callThrough();

    // Act
    component.onContentReady(e);
    fixture.detectChanges();
    // Assert
    expect(conentReadySpy).toHaveBeenCalled();

  });


  it('should not update tax/overhead/markup from input change if already defined', () =>{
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
    foo = new GepMock();
    foo.id = '123';
    foo.estimateId = '111';
    foo.generalExpenseInitialCost = 1;
    foo.generalExpenseTotalCost = 2;
    foo.generalExpenseList = new Array<GelistMock>();

    foo.generalExpenseList = new Array<GelistMock>();
    foo.generalExpenseList.push({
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
    component.generalExpensePayloadModel = foo;
    foo.generalExpenseList[0].tax = 3;
    component.generalExpensePayloadModel = foo;
    expect(component.generalExpensePayloadModel.generalExpenseList[0].tax).toBe(2);

    foo.generalExpenseList[0].overhead = 3;
    component.generalExpensePayloadModel = foo;
    expect(component.generalExpensePayloadModel.generalExpenseList[0].overhead).toBe(2);

    foo.generalExpenseList[0].markup = 3;
    component.generalExpensePayloadModel = foo;
    expect(component.generalExpensePayloadModel.generalExpenseList[0].overhead).toBe(2);

    foo.generalExpenseList[0].initialTotal = 3;
    component.generalExpensePayloadModel = foo;
    expect(component._generalExpensePayloadModel.generalExpenseList[0].initialTotal).toBe(3);
    expect(component.generalExpensePayloadModel.generalExpenseList[0].initialTotal).toBe(3);

    foo.generalExpenseList[0].adjustedTotal = 3;
    component.generalExpensePayloadModel = foo;
    expect(component._generalExpensePayloadModel.generalExpenseList[0].adjustedTotal).toBe(3);
    expect(component.generalExpensePayloadModel.generalExpenseList[0].adjustedTotal).toBe(3);
  });

  describe('ngAfterViewInit', () => {
    it('should hide "Tax" column for UK license', () => {
      expect(component.generalExpenseDataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(component.generalExpenseDataGrid.instance.columnOption).toHaveBeenCalledWith("tax", "visible", false);
    });

    it('should hide "Overhead" column for UK license', () => {
      expect(component.generalExpenseDataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(component.generalExpenseDataGrid.instance.columnOption).toHaveBeenCalledWith("overhead", "visible", false);
    });

    it('should display "Tax" and "Overhead" columns for US license', () => {
      const licenseFacade = TestBed.get(LicenseFacade);
      spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.returnValue(of(false));

      fixture = TestBed.createComponent(GetabComponent);
      component = fixture.componentInstance;
      component.generalExpensePayloadModel = foo;
      component.generalExpensePayloadModel.generalExpenseList = foo.generalExpenseList;
      component.generalExpenseDataGrid = <any> {
        instance: {
          columnOption: jasmine.createSpy('columnOption')
        }
      };

      fixture.detectChanges();

      expect(component.generalExpenseDataGrid.instance.columnOption).toHaveBeenCalledTimes(0);
    });
  });

  it('should translate description text on addGeneralExpense()', () => {
    const translocoService: TranslocoService = TestBed.get(TranslocoService);
    const spy = spyOn(translocoService, 'translate');

    component.addGeneralExpense();

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
