import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { NEVER, Observable, of } from 'rxjs';

import { EstimateCloseoutLaborComponent } from './estimate-closeout-labor.component';
import { CloseoutStateService } from '../../../application-services/closeout-state.service';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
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
import { MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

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

describe('EstimateCloseoutLaborComponent', () => {
  let component: EstimateCloseoutLaborComponent;
  let fixture: ComponentFixture<EstimateCloseoutLaborComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  let closeoutStateServiceStub: CloseoutStateService;
  let aptrinsicStub: AptrinsicService;
  let estimatesFacadeStub: HcuiEstimatesFacade;

  beforeEach(waitForAsync( () => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    closeoutFacadeStub.labor$ = NEVER;
    spyOnAllFunctions(closeoutFacadeStub);

    closeoutStateServiceStub = MockService(CloseoutStateService);
    closeoutStateServiceStub.currency$ = NEVER;

    aptrinsicStub = MockService(AptrinsicService);
    aptrinsicStub.aptrinsicTrack = jest.fn();

    estimatesFacadeStub = MockService(HcuiEstimatesFacade);
    estimatesFacadeStub.selectedEstimate$ = NEVER;

    TestBed.configureTestingModule({
      declarations: [EstimateCloseoutLaborComponent, LaborMockComponent, SubgrouplistMockComponent],
      providers: [
        { provide: AptrinsicService, useValue: aptrinsicStub },
        { provide: CloseoutFacade, useValue: closeoutFacadeStub },
        { provide: CloseoutStateService, useValue: closeoutStateServiceStub },
        { provide: HcuiEstimatesFacade, useValue: estimatesFacadeStub },
      ],
    }).compileComponents();
  }));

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

    component.onSaveLabor(laborPayloadModel);
    expect(closeoutFacadeStub.saveLaborUsingLineItemData).toHaveBeenCalledWith(laborPayloadModel, estimateId);
  });

  describe('aptrinsicHandleLaborChange', () => {
    it('should log any errors in aptrinsicHandleLaborChange', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutLaborComponent);
      const component = fixture.componentInstance;
      const iterateSpy = jest.spyOn(component, 'iterate').mockImplementation(() => {
        throw new Error('error!');
      });
      const consoleSpy = jest.spyOn(console, 'error');
      fixture.detectChanges();

      component.aptrinsicHandleLaborChange({} as LaborPayloadModel);

      expect(iterateSpy).toHaveBeenCalled();
      expect(aptrinsicStub.aptrinsicTrack).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalled();
    });

    it('bothPopulated should remain false if labor.blended.fringe !== 0', () => {
      closeoutFacadeStub.labor$ = of({
        blended: {
          cost: 0,
          burden: 0,
          fringe: 1,
          total: 0,
        },
      } as LaborPayloadModel);

      const testObj = <any>{ blended: { burden: 1, fringe: 0 }, rateType: 1, fringe: true };

      const fixture = TestBed.createComponent(EstimateCloseoutLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.aptrinsicHandleLaborChange(testObj);

      const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];

      expect(component.key).toEqual('fringe');
      expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
      expect(args[1]['Are Both Populated']).toBe(false);
    });

    it('bothPopulated should remain false if labor.crewItemList[this.index].fringe !== 0', () => {
      closeoutFacadeStub.labor$ = of({
        blended: {
          cost: 0,
          burden: 0,
          fringe: 1,
          total: 0,
        },
        crewItemList: [{ burden: 1, fringe: 1 }],
      } as LaborPayloadModel);

      const testObj = <any>{ crewItemList: [{ burden: 1, fringe: 0 }], rateType: 0, fringe: true, 0: true };

      const fixture = TestBed.createComponent(EstimateCloseoutLaborComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.aptrinsicHandleLaborChange(testObj);

      const args = (aptrinsicStub.aptrinsicTrack as jest.Mock).mock.calls[0];

      expect(component.key).toEqual('fringe');
      expect(aptrinsicStub.aptrinsicTrack).toHaveBeenCalled();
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
