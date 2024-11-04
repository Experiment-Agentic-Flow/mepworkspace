import { TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ContentProvidersStateService } from './content-providers-state.service';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';

describe('ContentProvidersStateService', () => {
  beforeEach(() => {
    const estimateFacadeMock = MockService(EstimatesFacade, { selectedEstimate$: EMPTY });
    const featureFlagsApiMock = MockService(FeatureFlagsApi, { featureFlagData$: EMPTY });
    const licenseFacadeMock = MockService(LicenseFacade);
    const annotationsFacadeMock = MockService(AnnotationsFacade);

    TestBed.configureTestingModule({
      providers: [
        ContentProvidersStateService,
        { provide: EstimatesFacade, useFactory: () => estimateFacadeMock },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiMock },
        { provide: LicenseFacade, useFactory: () => licenseFacadeMock },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeMock },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProvidersStateService);
    expect(subject).toBeTruthy();
  });

  [
    { laborUnits: LaborUnits.TrimbleLabor, expectedLaborUnits: LaborUnits.TrimbleLabor },
    { laborUnits: LaborUnits.MCAALabor, expectedLaborUnits: LaborUnits.MCAALabor },
    { laborUnits: LaborUnits.UKLabour, expectedLaborUnits: LaborUnits.TrimbleLabor },
    { laborUnits: LaborUnits.NECANormal, expectedLaborUnits: LaborUnits.NECANormal },
    { laborUnits: LaborUnits.NECADifficult, expectedLaborUnits: LaborUnits.NECADifficult },
    { laborUnits: LaborUnits.NECAVeryDifficult, expectedLaborUnits: LaborUnits.NECAVeryDifficult },
  ].forEach((testCase) => {
    it(`should get labor units ${testCase.laborUnits} on selected estimate`, () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of({ laborUnits: testCase.laborUnits } as Estimate);
      const subject = TestBed.inject(ContentProvidersStateService);

      const emits = [];
      subject.laborUnits$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([testCase.expectedLaborUnits]);
    });
  });
});
