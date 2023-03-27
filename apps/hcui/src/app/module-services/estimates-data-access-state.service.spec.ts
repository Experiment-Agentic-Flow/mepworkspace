import { EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

import { EstimatesDataAccessStateService } from './estimates-data-access-state.service';

describe('EstimatesDataAccessStateService', () => {
  const licenseFacadeStub = MockService(LicenseFacade, {
    isShowV1Estimates$: EMPTY,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EstimatesDataAccessStateService,
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub
        }
      ]
    });

  });

  it('should set isShowV1Estimates$ with isShowV1Estimates from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isShowV1Estimates$ = of(true);

    const service: EstimatesDataAccessStateService = TestBed.inject(EstimatesDataAccessStateService);
    let result = false;
    service.isShowV1Estimates$.subscribe(showV1Estimates => result = showV1Estimates);

    expect(result).toEqual(true);
  });

});
