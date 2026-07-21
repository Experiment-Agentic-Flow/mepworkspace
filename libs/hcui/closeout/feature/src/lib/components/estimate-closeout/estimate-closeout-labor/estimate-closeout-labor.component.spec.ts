import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { NEVER, of } from 'rxjs';

import { EstimateCloseoutLaborComponent } from './estimate-closeout-labor.component';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import {
  CloseoutFacade,
  IndirectLaborCrewItemModel,
  LaborBlendedModel,
  LaborCrewItemModel,
  LaborPayloadModel,
  LaborRateType,
} from '@hcworkspace/hcui/closeout/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { LaborComponent } from '../../labor/labor.component';
import { SubgroupComponent } from '../../subgroup/subgroup.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('EstimateCloseoutLaborComponent', () => {
  let component: EstimateCloseoutLaborComponent;
  let fixture: ComponentFixture<EstimateCloseoutLaborComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  let estimatesApi: EstimatesApi;
  let aptrinsicStub: AptrinsicService;

  beforeEach(waitForAsync(() => {
    closeoutFacadeStub = MockService(CloseoutFacade);
    closeoutFacadeStub.labor$ = NEVER;
    spyOnAllFunctions(closeoutFacadeStub);

    estimatesApi = MockService(EstimatesApi);
    estimatesApi.currency$ = NEVER;
    estimatesApi.selectedEstimate$ = NEVER;
    estimatesApi.selectedEstimateId = signal('mock-estimate-id');

    aptrinsicStub = MockService(AptrinsicService);
    aptrinsicStub.aptrinsicTrack = jest.fn();

    TestBed.configureTestingModule({
      declarations: [EstimateCloseoutLaborComponent, MockComponent(LaborComponent), MockComponent(SubgroupComponent)],
      providers: [
        { provide: AptrinsicService, useValue: aptrinsicStub },
        { provide: CloseoutFacade, useValue: closeoutFacadeStub },
        { provide: EstimatesApi, useValue: estimatesApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EstimateCloseoutLaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('constructor should subscribe to labor$ and set laborState', () => {
    const laborMock: LaborPayloadModel = {
      id: 'test-id',
      estimateId: 'test-estimate-id',
      rateType: LaborRateType.Blended,
      crewItemList: [],
      indirectLaborCrewItemList: [],
      blended: { cost: 0, burden: 1, fringe: 2, total: 3 },
      crewCostPerHour: 0,
      directLaborTotalHours: 0,
      directLaborCostTotal: 0,
      indirectLaborCostTotal: 0,
      indirectLaborHoursTotal: 0,
      totalHours: 0,
      laborCostTotal: 0,
      directStarted: false,
      indirectStarted: false,
      breakdownStarted: false,
    };
    closeoutFacadeStub.labor$ = of(laborMock);

    const fixture = TestBed.createComponent(EstimateCloseoutLaborComponent);
    const component = fixture.componentInstance;

    expect(component.laborState).toEqual(laborMock);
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
    component.selectedEstimateId = estimateId;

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
      const errorText = 'error!';
      const iterateSpy = jest.spyOn(component, 'iterate').mockImplementation(() => {
        throw new Error(errorText);
      });
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      fixture.detectChanges();

      component.aptrinsicHandleLaborChange({} as LaborPayloadModel);

      expect(iterateSpy).toThrow(errorText);
      expect(aptrinsicStub.aptrinsicTrack).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('handle labor failure ' + new Error(errorText));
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
});
