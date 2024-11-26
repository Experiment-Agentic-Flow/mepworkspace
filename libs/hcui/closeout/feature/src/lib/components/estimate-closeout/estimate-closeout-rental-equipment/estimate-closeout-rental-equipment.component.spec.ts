import { TestBed } from '@angular/core/testing';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { CloseoutFacade, EquipmentPayloadModel, RateType } from '@hcworkspace/hcui/closeout/data-access';
import { NEVER, Observable, of } from 'rxjs';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';
import { EstimateCloseoutRentalEquipmentComponent } from './estimate-closeout-rental-equipment.component';
import { cloneDeep } from 'lodash';
import { Component, Input } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';

@Component({ template: '', selector: 'mep-equipmenttab' })
class EquipmentMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() currency$: Observable<string>;
  @Input() payloadModel: EquipmentPayloadModel;
}

describe('EstimateCloseoutRentalEquipmentComponent', () => {
  const rentalEquipmentModelMock: EquipmentPayloadModel = {
    id: 'test-id',
    estimateId: 'test-estimate-id',
    equipmentList: [
      {
        id: 'equipment-id',
        equipment: 'equipment',
        quantity: 1,
        rentalLength: 1,
        rateType: RateType.Daily,
        rentalRate: 1,
        initialTotal: 1,
        tax: 1,
        overhead: 1,
        markup: 1,
        adjustedTotal: 1,
        delete: false,
      },
    ],
    equipmentInitialCost: 1,
    equipmentTotalCost: 1,
  };
  let closeoutFacadeStub: CloseoutFacade;
  let closeoutStateServiceStub: CloseoutStateService;
  let aptrinsicStub: AptrinsicService;
  let estimatesFacadeStub: HcuiEstimatesFacade;

  beforeEach(() => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    closeoutFacadeStub.equipment$ = NEVER;
    closeoutFacadeStub.loadedEquipment$ = NEVER;
    spyOnAllFunctions(closeoutFacadeStub);

    closeoutStateServiceStub = MockService(CloseoutStateService);
    closeoutStateServiceStub.currency$ = NEVER;

    aptrinsicStub = MockService(AptrinsicService);
    aptrinsicStub.aptrinsicTrack = jest.fn();

    estimatesFacadeStub = MockService(HcuiEstimatesFacade);
    estimatesFacadeStub.selectedEstimate$ = NEVER;
    TestBed.configureTestingModule({
      declarations: [EstimateCloseoutRentalEquipmentComponent, EquipmentMockComponent],
      providers: [
        { provide: AptrinsicService, useValue: aptrinsicStub },
        { provide: CloseoutFacade, useValue: closeoutFacadeStub },
        { provide: CloseoutStateService, useValue: closeoutStateServiceStub },
        { provide: HcuiEstimatesFacade, useValue: estimatesFacadeStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should load rental equipment', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);

    fixture.detectChanges();

    expect(closeoutFacadeStub.loadEquipment).toHaveBeenCalled();
  });

  it('should set rental equipment model with what is coming from the state', () => {
    closeoutFacadeStub.equipment$ = of(rentalEquipmentModelMock);
    closeoutFacadeStub.loadedEquipment$ = of(true);
    const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
    const component = fixture.componentInstance;

    component.equipmentState = null;
    fixture.detectChanges();

    expect(component.updatedEquipmentPayload).toEqual(cloneDeep(rentalEquipmentModelMock));
    expect(component.equipmentState).toEqual(rentalEquipmentModelMock);
  });

  it('should not set rental equipment model with what is coming from the state when loadedEquipment is false', () => {
    closeoutFacadeStub.loadedEquipment$ = of(false);
    const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.updatedEquipmentPayload).toBeUndefined();
    expect(component.equipmentState).toBeUndefined();
  });

  it('should set currency symbol with what is coming from the state', () => {
   closeoutStateServiceStub.currency$ = of('USD');
    const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.currencySymbol$.subscribe((symbol) => emits.push(symbol));
    expect(emits[0]).toEqual('$');
  });

  it('should save rental equipment', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const estimateId = 'test';
    component.estimateId = estimateId;

    component.onSaveEquipment(rentalEquipmentModelMock);

    expect(closeoutFacadeStub.saveEquipmentUsingLineItemData).toHaveBeenCalledWith(rentalEquipmentModelMock, estimateId);
  });

  it('ngOnDestroy() should set alive to false', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(component.alive).toEqual(false);
  });

  it('ngOnDestroy() should call unloadEquipment', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(closeoutFacadeStub.unloadEquipment).toHaveBeenCalled();
  });

   describe('handleEquipmentChange', () => {
    it('should set changed to false if tax === 0 and key === tax', () => {
      const state = { equipmentList: [{ tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
      const component = fixture.componentInstance;
      component.equipmentState = state;
      fixture.detectChanges();
      const testObj = { equipmentList: [{ tax: 1, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      
      component.handleEquipmentChange(testObj);
      
      const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
      expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if tax === 2 and key === tax', () => {
      const state = { equipmentList: [{ tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
      const component = fixture.componentInstance;
      component.equipmentState = state;
      fixture.detectChanges();
      const testObj = { equipmentList: [{ tax: 1, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      component.equipmentState.equipmentList[0].tax = 2;
      
      component.handleEquipmentChange(testObj);
      const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
      expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should set changed to false if overhead === 0 and key === overhead', () => {
      const state = { equipmentList: [{ tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
      const component = fixture.componentInstance;
      component.equipmentState = state;
      fixture.detectChanges();
      const testObj = { equipmentList: [{ tax: 0, overhead: 1, markup: 0 }] } as EquipmentPayloadModel;
      
      
      component.handleEquipmentChange(testObj);
      const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
      expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if overhead === 2 and key === overhead', () => {
      const state = { equipmentList: [{ tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
      const component = fixture.componentInstance;
      component.equipmentState = state;
      fixture.detectChanges();
      const testObj = { equipmentList: [{ tax: 0, overhead: 1, markup: 0 }] } as EquipmentPayloadModel;
      component.equipmentState.equipmentList[0].overhead = 2;
      
      component.handleEquipmentChange(testObj);

      const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
      expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should set changed to false if markup === 0 and key === markup', () => {
      const state = { equipmentList: [{ tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
      const component = fixture.componentInstance;
      component.equipmentState = state;
      fixture.detectChanges();
      const testObj = { equipmentList: [{ tax: 0, overhead: 0, markup: 1 }] } as EquipmentPayloadModel;
      
      component.handleEquipmentChange(testObj);
      
      const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
      expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(false);
    });

    it('should set changed to true if markup === 2 and key === markup', () => {
      const state = { equipmentList: [{ tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
      const component = fixture.componentInstance;
      component.equipmentState = state;
      fixture.detectChanges();
      const testObj = { equipmentList: [{ tax: 0, overhead: 0, markup: 1 }] } as EquipmentPayloadModel;
      component.equipmentState.equipmentList[0].markup = 2;
      
      component.handleEquipmentChange(testObj);
      
      const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];
      expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should not call aptrinsic if key === delete', () => {
      const state = { equipmentList: [{ tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
      const component = fixture.componentInstance;
      component.equipmentState = state;
      fixture.detectChanges();
      const testObj = { equipmentList: [{ delete: false, tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      component.equipmentState.equipmentList[0].delete = true;
      
      component.handleEquipmentChange(testObj);
      
      expect(aptrinsicStub.aptrinsicTrack).not.toHaveBeenCalled();
    });

    it('should log any errors', () => {
      const state = { equipmentList: [{ tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
      const component = fixture.componentInstance;
      component.equipmentState = state;
      fixture.detectChanges();
      const errorText = 'error!';
      const testObj = { equipmentList: [{ delete: false, tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      component.equipmentState.equipmentList[0].delete = true;
      const iterateSpy = jest.spyOn(component, 'iterate').mockImplementation(() => {
        throw new Error(errorText);
      });
      const consoleSpy = jest.spyOn(console, 'error');

      component.handleEquipmentChange(testObj);

      expect(iterateSpy).toHaveBeenCalled();
      expect(aptrinsicStub.aptrinsicTrack).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalled();
    });
   });
});
