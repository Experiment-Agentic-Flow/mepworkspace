import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Observable, of } from 'rxjs';

import { EstimateCloseoutLaborComponent } from './estimate-closeout-labor.component';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';
import { AptrinsicService } from '@hcworkspace/gainsight';
import {
  CloseoutFacade,
  IndirectLaborCrewItemModel,
  LaborBlendedModel,
  LaborCrewItemModel,
  LaborPayloadModel,
  LaborRateType,
  SubContractorGroup,
} from '@hcworkspace/hcui/closeout/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

@Component({ template: '', selector: 'mep-labor' })
class LaborMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() currency$: Observable<string>;
  @Input() subSection: string;
  @Input() estimateVersion2: boolean;
}
@Component({ template: '', selector: 'mep-subgrouplist' })
class SubgrouplistMockComponent {
  @Input() currencySymbol$: Observable<string>;
  @Input() subContractorGroups: SubContractorGroup[];
}
const closeoutFacade: CloseoutFacade = <any>{
  saveLabor() {},
  saveLaborUsingLineItemData() {},
  get labor$() {
    return of();
  },
};
const closeoutStateService = <any>{
  get currency$() {
    return of();
  },
};
const aptrinsicStub = <any>{
  aptrinsicTrack(e, o) {},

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

describe('EstimateCloseoutLaborComponent', () => {
  let component: EstimateCloseoutLaborComponent;
  let fixture: ComponentFixture<EstimateCloseoutLaborComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EstimateCloseoutLaborComponent, LaborMockComponent, SubgrouplistMockComponent],
      providers: [
        { provide: AptrinsicService, useFactory: () => aptrinsicStub },
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: CloseoutStateService, useFactory: () => closeoutStateService },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateCloseoutLaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should save general labor using line item data', () => {
    class LaborPayloadModelMock implements LaborPayloadModel {
      id: string;
      estimateId: string;
      rateType: LaborRateType;
      crewItemList: LaborCrewItemModel[];
      indirectLaborCrewItemList: IndirectLaborCrewItemModel[];
      blended: LaborBlendedModel;
      crewCostPerHour: number;
      directLaborTotalHours: number;
      directLaborCostTotal: number;
      indirectLaborCostTotal: number;
      indirectLaborHoursTotal: number;
      totalHours: number;
      laborCostTotal: number;
      directStarted: boolean;
      indirectStarted: boolean;
      breakdownStarted: boolean;
      factoredHours: number;
      totalCost: number;
    }

    const mockLaborState = new LaborPayloadModelMock();
    mockLaborState.rateType = LaborRateType.Blended;
    mockLaborState.blended = {
      cost: 0,
      burden: 0,
      fringe: 0,
      total: 0,
    };
    component.laborState = mockLaborState;
    const estimateId = '123';
    component.estimateId = estimateId;

    const laborPayloadModel = new LaborPayloadModelMock();
    laborPayloadModel.rateType = LaborRateType.Blended;
    laborPayloadModel.blended = {
      cost: 0,
      burden: 1,
      fringe: 0,
      total: 0,
    };

    spyOn(closeoutFacade, 'saveLaborUsingLineItemData');
    component.onSaveLabor(laborPayloadModel);
    expect(closeoutFacade.saveLaborUsingLineItemData).toHaveBeenCalledWith(laborPayloadModel, estimateId);
  });

  describe('aptrinsicHandleLaborChange', () => {
    it('should log any errors in aptrinsicHandleLaborChange', () => {
      const aptrinsicService: any = TestBed.inject(AptrinsicService);
      const aptrinsicSpy = spyOn(aptrinsicService, 'aptrinsicTrack');

      const fixture = TestBed.createComponent(EstimateCloseoutLaborComponent);
      const component = fixture.componentInstance;
      const iterateSpy = spyOn(component, 'iterate').and.throwError('error!');
      const consoleSpy = spyOn(console, 'error');
      fixture.detectChanges();

      component.aptrinsicHandleLaborChange(<any>{});

      expect(iterateSpy).toHaveBeenCalled();
      expect(aptrinsicSpy).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalled();
    });

    it('bothPopulated should remain false if labor.blended.fringe !== 0', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      spyOnProperty(closeoutFacade, 'labor$').and.returnValue(
        of(<any>{
          blended: {
            cost: 0,
            burden: 0,
            fringe: 1,
            total: 0,
          },
        })
      );

      const aptrinsicService: any = TestBed.inject(AptrinsicService);
      const aptrinsicSpy = spyOn(aptrinsicService, 'aptrinsicTrack');
      const testObj = <any>{ blended: { burden: 1, fringe: 0 }, rateType: 1, fringe: true };

      const fixture = TestBed.createComponent(EstimateCloseoutLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.aptrinsicHandleLaborChange(testObj);

      const args = aptrinsicStub.aptrinsicTrack.calls.argsFor(0);

      expect(component.key).toEqual('fringe');
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Are Both Populated']).toBe(false);
    });

    it('bothPopulated should remain false if labor.crewItemList[this.index].fringe !== 0', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      spyOnProperty(closeoutFacade, 'labor$').and.returnValue(
        of(<any>{
          blended: {
            cost: 0,
            burden: 0,
            fringe: 1,
            total: 0,
          },
          crewItemList: [{ burden: 1, fringe: 1 }],
        })
      );

      const aptrinsicService: any = TestBed.inject(AptrinsicService);
      const aptrinsicSpy = spyOn(aptrinsicService, 'aptrinsicTrack');

      const testObj = <any>{ crewItemList: [{ burden: 1, fringe: 0 }], rateType: 0, fringe: true, 0: true };

      const fixture = TestBed.createComponent(EstimateCloseoutLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.aptrinsicHandleLaborChange(testObj);

      const args = aptrinsicService.aptrinsicTrack.calls.argsFor(0);

      expect(component.key).toEqual('fringe');
      expect(aptrinsicSpy).toHaveBeenCalled();
      expect(args[1]['Are Both Populated']).toBe(false);
    });
  });

  it('ngOnDestroy() should set alive to false', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutLaborComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.alive).toEqual(false);
  });
});
