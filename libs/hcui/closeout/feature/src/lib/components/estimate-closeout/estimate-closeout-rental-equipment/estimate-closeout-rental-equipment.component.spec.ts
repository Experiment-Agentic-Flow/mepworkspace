import { TestBed } from '@angular/core/testing';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { CloseoutFacade, EquipmentPayloadModel, RateType } from '@hcworkspace/hcui/closeout/data-access';
import { Observable, of } from 'rxjs';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';
import { EstimateCloseoutRentalEquipmentComponent } from './estimate-closeout-rental-equipment.component';
import * as _ from 'lodash';
import { Component, Input } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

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

  const closeoutFacadeStub: CloseoutFacade = <any>{
    saveEquipment() {},
    saveEquipmentUsingLineItemData() {},
    loadEquipment() {},
    unloadEquipment(){},
    get equipment$() {
      return of();
    },
    get loadedEquipment$() {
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
      declarations: [EstimateCloseoutRentalEquipmentComponent, EquipmentMockComponent],
      providers: [
        { provide: AptrinsicService, useFactory: () => aptrinsicStub },
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        { provide: CloseoutStateService, useFactory: () => closeoutStateServiceStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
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

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    const loadSpy = spyOn(closeoutFacade, 'loadEquipment').and.callFake(() => {});

    fixture.detectChanges();

    expect(loadSpy).toHaveBeenCalled();
  });

  it('should set rental equipment model with what is coming from the state', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
    const component = fixture.componentInstance;

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    spyOnProperty(closeoutFacade, 'equipment$').and.returnValue(of(rentalEquipmentModelMock));
    component.equipmentState = null;

    fixture.detectChanges();

    expect(component.updatedEquipmentPayload).toEqual(_.cloneDeep(rentalEquipmentModelMock));
    expect(component.equipmentState).toEqual(rentalEquipmentModelMock);
  });

  it('should not set rental equipment model with what is coming from the state when loadedEquipment is false', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
    const component = fixture.componentInstance;

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    spyOnProperty(closeoutFacade, 'loadedEquipment$').and.returnValue(of(false));

    fixture.detectChanges();

    expect(component.updatedEquipmentPayload).toBeUndefined();
    expect(component.equipmentState).toBeUndefined();
  });

  it('should set currency symbol with what is coming from the state', () => {
    const expectedCurrencySymbol = '$';
    jasmine.createSpy('getCurrencySymbol').and.returnValue(expectedCurrencySymbol);

    const closeoutStateService = TestBed.inject(CloseoutStateService);
    spyOnProperty(closeoutStateService, 'currency$').and.returnValue(of('USD'));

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

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    spyOn(closeoutFacade, 'saveEquipmentUsingLineItemData');

    component.onSaveEquipment(rentalEquipmentModelMock);

    expect(closeoutFacade.saveEquipmentUsingLineItemData).toHaveBeenCalledWith(rentalEquipmentModelMock, estimateId);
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
    const closeoutFacade = TestBed.inject(CloseoutFacade);
    const unloadSpy = spyOn(closeoutFacade, 'unloadEquipment');

    fixture.detectChanges();

    component.ngOnDestroy();

    expect(unloadSpy).toHaveBeenCalled();
  });

  describe('handleEquipmentChange', () => {
    it('should set changed to false if tax === 0 and key === tax', () => {
      const state = { equipmentList: [{ tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
      const component = fixture.componentInstance;
      component.equipmentState = state;
      fixture.detectChanges();
      const testObj = { equipmentList: [{ tax: 1, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleEquipmentChange(testObj);
      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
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
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleEquipmentChange(testObj);
      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should set changed to false if overhead === 0 and key === overhead', () => {
      const state = { equipmentList: [{ tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
      const component = fixture.componentInstance;
      component.equipmentState = state;
      fixture.detectChanges();
      const testObj = { equipmentList: [{ tax: 0, overhead: 1, markup: 0 }] } as EquipmentPayloadModel;
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleEquipmentChange(testObj);
      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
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
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleEquipmentChange(testObj);
      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Is Change']).toBe(true);
    });

    it('should set changed to false if markup === 0 and key === markup', () => {
      const state = { equipmentList: [{ tax: 0, overhead: 0, markup: 0 }] } as EquipmentPayloadModel;
      const fixture = TestBed.createComponent(EstimateCloseoutRentalEquipmentComponent);
      const component = fixture.componentInstance;
      component.equipmentState = state;
      fixture.detectChanges();
      const testObj = { equipmentList: [{ tax: 0, overhead: 0, markup: 1 }] } as EquipmentPayloadModel;
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleEquipmentChange(testObj);
      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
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
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleEquipmentChange(testObj);
      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);
      expect(aptrinsicSpy).toHaveBeenCalled();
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
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      component.handleEquipmentChange(testObj);
      expect(aptrinsicSpy).not.toHaveBeenCalled();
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
      const aptrinsicSpy = spyOn(aptrinsicStub, 'aptrinsicTrack');
      const iterateSpy = spyOn(component, 'iterate').and.throwError(errorText);
      const consoleSpy = spyOn(console, 'error');
      component.handleEquipmentChange(testObj);
      expect(iterateSpy).toHaveBeenCalled();
      expect(aptrinsicSpy).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalled();
    });
  });
});
