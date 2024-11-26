import { TestBed } from '@angular/core/testing';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { CloseoutFacade, GeneralExpensePayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { NEVER, Observable, of } from 'rxjs';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';
import { EstimateCloseoutGeneralExpensesComponent } from './estimate-closeout-general-expenses.component';
import { cloneDeep } from 'lodash';
import { Component, Input } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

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
  let closeoutFacadeStub: CloseoutFacade;
  let closeoutStateServiceStub: CloseoutStateService;
  let aptrinsicStub: AptrinsicService;
  let estimatesFacadeStub: HcuiEstimatesFacade;

  beforeEach(() => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    closeoutFacadeStub.generalExpense$ = NEVER;
    closeoutFacadeStub.loadedGeneralExpense$ = NEVER;
    spyOnAllFunctions(closeoutFacadeStub);

    closeoutStateServiceStub = MockService(CloseoutStateService);
    closeoutStateServiceStub.currency$ = NEVER;

    aptrinsicStub = MockService(AptrinsicService);
    aptrinsicStub.aptrinsicTrack = jest.fn();

    estimatesFacadeStub = MockService(HcuiEstimatesFacade);
    estimatesFacadeStub.selectedEstimate$ = NEVER;

    TestBed.configureTestingModule({
      declarations: [EstimateCloseoutGeneralExpensesComponent, GetabMockComponent],
      providers: [
        { provide: AptrinsicService, useValue: aptrinsicStub },
        { provide: CloseoutFacade, useValue: closeoutFacadeStub },
        { provide: CloseoutStateService, useValue: closeoutStateServiceStub },
        { provide: HcuiEstimatesFacade, useValue: estimatesFacadeStub },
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

    fixture.detectChanges();

    expect(closeoutFacadeStub.loadGeneralExpense).toHaveBeenCalled();
  });

  it('should set general expenses model with what is coming from the state', () => {
    closeoutFacadeStub.generalExpense$ = of(generalExpenseModelMock);
    closeoutFacadeStub.loadedGeneralExpense$ = of(true);
    const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
    const component = fixture.componentInstance;

    component.expenseState = null;
    fixture.detectChanges();

    expect(component.updatedGeneralExpensePayload).toEqual(cloneDeep(generalExpenseModelMock));
    expect(component.expenseState).toEqual(generalExpenseModelMock);
  });

  it('should not set general expenses model with what is coming from the state when loadedGeneralExpense is false', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
    const component = fixture.componentInstance;

    closeoutFacadeStub.loadedGeneralExpense$ = of(false);
    fixture.detectChanges();

    expect(component.updatedGeneralExpensePayload).toBeUndefined();
    expect(component.expenseState).toBeUndefined();
  });

  it('should set currency symbol with what is coming from the state', () => {
    closeoutStateServiceStub.currency$ = of('USD');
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

    component.onSaveGeneralExpense(generalExpenseModelMock);

    expect(closeoutFacadeStub.saveGeneralExpenseUsingLineItemData).toHaveBeenCalledWith(
      generalExpenseModelMock,
      estimateId
    );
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

    component.ngOnDestroy();

    expect(closeoutFacadeStub.unloadGeneralExpense).toHaveBeenCalled();
  });

  describe('handleExpenseChange', () => {
    it('should set changed to false if tax === 0 and key === tax', () => {
      const state = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
      const component = fixture.componentInstance;
      component.expenseState = state;
      const testObj = { generalExpenseList: [{ tax: 1, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;

      component.handleExpenseChange(testObj);
      const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];

      expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if tax === 2 and key === tax', () => {
      const state = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
      const component = fixture.componentInstance;
      component.expenseState = state;
      const testObj = { generalExpenseList: [{ tax: 1, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      component.expenseState.generalExpenseList[0].tax = 2;

      component.handleExpenseChange(testObj);

      const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
      expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should set changed to false if overhead === 0 and key === overhead', () => {
      const state = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
      const component = fixture.componentInstance;
      component.expenseState = state;
      const testObj = { generalExpenseList: [{ tax: 0, overhead: 1, markup: 0 }] } as GeneralExpensePayloadModel;

      component.handleExpenseChange(testObj);

      const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
      expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if overhead === 2 and key === overhead', () => {
      const state = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
      const component = fixture.componentInstance;
      component.expenseState = state;
      const testObj = { generalExpenseList: [{ tax: 0, overhead: 1, markup: 0 }] } as GeneralExpensePayloadModel;
      component.expenseState.generalExpenseList[0].overhead = 2;

      component.handleExpenseChange(testObj);

      const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
      expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should set changed to false if markup === 0 and key === markup', () => {
      const state = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
      const component = fixture.componentInstance;
      component.expenseState = state;
      const testObj = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 1 }] } as GeneralExpensePayloadModel;

      component.handleExpenseChange(testObj);

      const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
      expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if markup === 2 and key === markup', () => {
      const state = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 0 }] } as GeneralExpensePayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutGeneralExpensesComponent);
      const component = fixture.componentInstance;
      component.expenseState = state;
      const testObj = { generalExpenseList: [{ tax: 0, overhead: 0, markup: 1 }] } as GeneralExpensePayloadModel;
      component.expenseState.generalExpenseList[0].markup = 2;

      component.handleExpenseChange(testObj);

      const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
      expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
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

      component.handleExpenseChange(testObj);

      expect(aptrinsicStub.aptrinsicTrack).not.toHaveBeenCalled();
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
      const iterateSpy = jest.spyOn(component, 'iterate').mockImplementation(() => {
        throw new Error(errorText);
      });
      const consoleSpy = jest.spyOn(console, 'error');

      component.handleExpenseChange(testObj);

      expect(iterateSpy).toHaveBeenCalled();
      expect(aptrinsicStub.aptrinsicTrack).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalled();
    });
  });
});
