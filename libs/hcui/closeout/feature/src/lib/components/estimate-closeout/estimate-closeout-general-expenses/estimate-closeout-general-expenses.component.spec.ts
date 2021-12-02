import { TestBed } from '@angular/core/testing';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { CloseoutFacade, GeneralExpensePayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Observable, of } from 'rxjs';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';
import { EstimateCloseoutGeneralExpensesComponent } from './estimate-closeout-general-expenses.component';
import * as _ from 'lodash';
import { Component, Input } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

@Component({ template: '', selector: 'mep-getab' })
class GetabMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() payloadModel: GeneralExpensePayloadModel;
  @Input() currency$: Observable<string>;
}
describe('EstimateCloseoutGeneralExpensesComponent', () => {
  const generalExpenseModelMock: GeneralExpensePayloadModel = {
    id: 'test-id',
    estimateId: 'test-estimate-id',
    generalExpenseList: [
      {
        id: 'test-general-expense-id',
        generalExpense: 'generalExpense',
        quantity: 1,
        cost: 1,
        initialTotal: 1,
        tax: 1,
        overhead: 1,
        markup: 1,
        adjustedTotal: 1,
        delete: false,
      },
    ],
    generalExpenseInitialCost: 1,
    generalExpenseTotalCost: 1,
  };

  const closeoutFacadeStub: CloseoutFacade = <any>{
    saveGeneralExpense() {},
    saveGeneralExpenseUsingLineItemData() {},
    loadGeneralExpense() {},
    unloadGeneralExpense() {},
    get generalExpense$() {
      return of();
    },
    get loadedGeneralExpense$() {
      return of(true);
    },
  };

  const closeoutStateServiceStub = <any>{
    get currency$() {
      return of();
    },
  };

  const aptrinsicStub = <any>{
    aptrinsicTrack(e: any, o: any) {},

    CL_ChangeDirectLaborType: 'Closeout - Change Direct Labor Type',
    NewType: 'NewType',
    WasOldFilledIn: 'Was Old Filled In',
    IsNewFilledIn: 'Is New Filled In',

    CL_ChangeTax: 'Closeout - Change Tax',
    CL_ChangeOverhead: 'Closeout - Change Overhead',
    CL_ChangeMarkup: 'Closeout - Change Markup',
    CL_ChangeAdjustment: 'Closeout - Change Adjustment',

    Activity: 'Activity',
    Level: 'Level',
    IsChange: 'Is Change',
    Value: 'Value',

    CL_ChangeBurden: 'Closeout - Change Burden',
    CL_ChangeFringe: 'Closeout - Change Fringe',
    TableType: 'Table Type',
    AreBothPopulated: 'Are Both Populated',

    CL_ChangeCalcLaborName: 'Closeout - Change Calculated Labor Name',
    RowNum: 'Row #',
    NewName: 'New Name',
  };

  const dummyEstimate = <any>{
    version: 1,
  }

  let estimatesFacadeStub: HcuiEstimatesFacade;
  estimatesFacadeStub = <any>{
    selectedEstimate$:of(dummyEstimate)
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EstimateCloseoutGeneralExpensesComponent, GetabMockComponent],
      providers: [
        { provide: AptrinsicService, useFactory: () => aptrinsicStub },
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        { provide: CloseoutStateService, useFactory: () => closeoutStateServiceStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should load general expenses', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
    const closeoutFacade = TestBed.inject(CloseoutFacade);
    const loadSpy = spyOn(closeoutFacade, 'loadGeneralExpense').and.callFake(() => {});

    fixture.detectChanges();

    expect(loadSpy).toHaveBeenCalled();
  });

  it('should set general expenses model with what is coming from the state', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
    const component = fixture.componentInstance;

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    spyOnProperty(closeoutFacade, 'generalExpense$').and.returnValue(of(generalExpenseModelMock));
    component.expenseState = null;

    fixture.detectChanges();

    expect(component.updatedGeneralExpensePayload).toEqual(_.cloneDeep(generalExpenseModelMock));
    expect(component.expenseState).toEqual(generalExpenseModelMock);
  });

  it('should not set general expenses model with what is coming from the state when loadedGeneralExpense is false', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
    const component = fixture.componentInstance;

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    spyOnProperty(closeoutFacade, 'loadedGeneralExpense$').and.returnValue(of(false));

    fixture.detectChanges();

    expect(component.updatedGeneralExpensePayload).toBeUndefined();
    expect(component.expenseState).toBeUndefined();
  });

  it('should set currency symbol with what is coming from the state', () => {
    const expectedCurrencySymbol = '$';
    jasmine.createSpy('getCurrencySymbol').and.returnValue(expectedCurrencySymbol);

    const closeoutStateService = TestBed.inject(CloseoutStateService);
    spyOnProperty(closeoutStateService, 'currency$').and.returnValue(of('USD'));

    const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.currencySymbol$.subscribe((symbol) => emits.push(symbol));
    expect(emits[0]).toEqual('$');
  });

  it('should save general expense using line item data', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const estimateId = '123';
    component.estimateId = estimateId;

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    spyOn(closeoutFacade, 'saveGeneralExpenseUsingLineItemData');

    component.onSaveGeneralExpense(generalExpenseModelMock);

    expect(closeoutFacade.saveGeneralExpenseUsingLineItemData).toHaveBeenCalledWith(generalExpenseModelMock, estimateId);
  });

  it('ngOnDestroy() should set alive to false', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(component.alive).toEqual(false);
  });

  it('ngOnDestroy() should call unloadGeneralExpense', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    const unloadSpy = spyOn(closeoutFacade, 'unloadGeneralExpense');

    component.ngOnDestroy();

    expect(unloadSpy).toHaveBeenCalled();
  });

  describe('handleExpenseChange', () => {
    it('should set changed to false if tax === 0 and key === tax', () => {
      const state = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
      const component = fixture.componentInstance;
      component.expenseState = state;
      const testObj = { generalExpenseList: [{ tax: 1, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');

      component.handleExpenseChange(testObj);
      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);

      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if tax === 2 and key === tax', () => {
      const state = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
      const component = fixture.componentInstance;
      component.expenseState = state;
      const testObj = { generalExpenseList: [{ tax: 1, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      component.expenseState.generalExpenseList[0].tax = 2;
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');

      component.handleExpenseChange(testObj);

      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should set changed to false if overhead === 0 and key === overhead', () => {
      const state = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
      const component = fixture.componentInstance;
      component.expenseState = state;
      const testObj = { generalExpenseList: [{ tax: 0, overhead: 1, markup: 0 }] } as GeneralExpensePayloadModel;
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');

      component.handleExpenseChange(testObj);

      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if overhead === 2 and key === overhead', () => {
      const state = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
      const component = fixture.componentInstance;
      component.expenseState = state;
      const testObj = { generalExpenseList: [{ tax: 0, overhead: 1, markup: 0 }] } as GeneralExpensePayloadModel;
      component.expenseState.generalExpenseList[0].overhead = 2;
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');

      component.handleExpenseChange(testObj);

      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should set changed to false if markup === 0 and key === markup', () => {
      const state = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
      const component = fixture.componentInstance;
      component.expenseState = state;
      const testObj = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 1 }] } as GeneralExpensePayloadModel;
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');

      component.handleExpenseChange(testObj);

      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if markup === 2 and key === markup', () => {
      const state = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
      const component = fixture.componentInstance;
      component.expenseState = state;
      const testObj = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 1 }] } as GeneralExpensePayloadModel;
      component.expenseState.generalExpenseList[0].markup = 2;
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');

      component.handleExpenseChange(testObj);

      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should not call aptrinsic if key === delete', () => {
      const state = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
      const component = fixture.componentInstance;
      component.expenseState = state;
      const testObj = {
        generalExpenseList: [{ delete: false, tax: 0, overhead: 0, markup: 0 }],
      } as GeneralExpensePayloadModel;
      component.expenseState.generalExpenseList[0].delete = true;
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');

      component.handleExpenseChange(testObj);

      expect(aptrinsicSpy).not.toHaveBeenCalled();
    });

    it('should log any errors', () => {
      const state = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
      const component = fixture.componentInstance;
      component.expenseState = state;
      const errorText = 'error!';
      const testObj = {
        generalExpenseList: [{ delete: false, tax: 0, overhead: 0, markup: 0 }],
      } as GeneralExpensePayloadModel;
      component.expenseState.generalExpenseList[0].delete = true;
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      const iterateSpy = spyOn(component, 'iterate').and.throwError(errorText);
      const consoleSpy = spyOn(console, 'error');

      component.handleExpenseChange(testObj);

      expect(iterateSpy).toHaveBeenCalled();
      expect(aptrinsicSpy).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalled();
    });
  });
});
