import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { Tier, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable, of } from 'rxjs';
import { WbsOrchestrationEffects } from './wbs-orchestration.effects';

describe('WbsOrchestration effects', () => {
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const wbsFacadeStub: Partial<WbsFacade> = {
      getRegionalWbsReferenceDataByTierAndIndustry: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        WbsOrchestrationEffects,
        { provide: WbsFacade, useValue: wbsFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(WbsOrchestrationEffects);
    expect(service).toBeTruthy();
  });

  describe('updateEstimate$', () => {
    it('should dispatch [Estimates] Update Estimate action on [Estimates] Select Estimate Success when workBreakdownTreeList is empty', () => {
      const expectedWbsReferenceData = [
        <WbsReferenceData>{
          color: 'red',
          forestId: 'forestId',
          id: 'id',
          industry: DiscriminatorIndustry.Electrical,
          region: 'UK',
          tier: Tier.Pro,
          treeId: 'treeId',
          treeName: 'WorkBreakdown',
        },
      ];

      const estimate = <HcuiEstimate>{
        workBreakdownTreeList: [],
        estimateid: 'estimateId',
      };

      const expectedEstimate = <HcuiEstimate>{
        workBreakdownTreeList: [
          <WorkBreakdownTree>{
            color: expectedWbsReferenceData[0].color,
            id: expectedWbsReferenceData[0].treeId,
            name: expectedWbsReferenceData[0].treeName,
          },
        ],
        estimateid: estimate.estimateid,
      };

      actions$ = hot('a', { a: EstimateActions.loadAndSelectEstimateSuccess({ estimate }) });

      const wbsFacade = TestBed.inject(WbsFacade);
      const getRegionalWbsReferenceSpy = jest
        .spyOn(wbsFacade, 'getRegionalWbsReferenceDataByTierAndIndustry')
        .mockReturnValue(of(expectedWbsReferenceData));

      const subject = TestBed.inject(WbsOrchestrationEffects);
      expect(subject.updateEstimate$).toBeObservable(
        hot('a', { a: EstimateActions.updateEstimate({ updatedEstimate: expectedEstimate }) })
      );
      expect(getRegionalWbsReferenceSpy).toHaveBeenCalled();
    });

    it('should dispatch [Estimates] Update Estimate action with the workBreakdownTreeList on [Estimates] Select Estimate Success', () => {
      const expectedWbsReferenceData = [
        <WbsReferenceData>{
          color: 'red',
          forestId: 'forestId',
          id: 'id',
          industry: DiscriminatorIndustry.Electrical,
          region: 'UK',
          tier: Tier.Pro,
          treeId: 'treeId',
          treeName: 'WorkBreakdown',
        },
      ];

      const estimate = <HcuiEstimate>{
        workBreakdownTreeList: [
          <WorkBreakdownTree>{
            color: expectedWbsReferenceData[0].color,
            id: expectedWbsReferenceData[0].treeId,
            name: expectedWbsReferenceData[0].treeName,
          },
        ],
        estimateid: 'estimateId',
      };

      actions$ = hot('a', { a: EstimateActions.loadAndSelectEstimateSuccess({ estimate }) });

      const wbsFacade = TestBed.inject(WbsFacade);
      const getRegionalWbsReferenceSpy = jest.spyOn(wbsFacade, 'getRegionalWbsReferenceDataByTierAndIndustry');

      const subject = TestBed.inject(WbsOrchestrationEffects);
      expect(subject.updateEstimate$).toBeObservable(
        hot('a', { a: EstimateActions.updateEstimate({ updatedEstimate: estimate }) })
      );
      expect(getRegionalWbsReferenceSpy).not.toHaveBeenCalled();
    });
  });
});
