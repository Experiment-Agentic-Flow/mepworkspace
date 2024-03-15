import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ContentProvidersStateService } from './content-providers-state.service';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

describe('ContentProvidersStateService', () => {
  beforeEach(() => {
    const estimateFacadeMock = MockService(EstimatesFacade, { selectedEstimate$: EMPTY });
    const licenseFacadeMock = MockService(LicenseFacade, { featureFlagData$: EMPTY });

    TestBed.configureTestingModule({
      providers: [
        ContentProvidersStateService,
        { provide: EstimatesFacade, useFactory: () => estimateFacadeMock },
        { provide: LicenseFacade, useFactory: () => licenseFacadeMock },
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
