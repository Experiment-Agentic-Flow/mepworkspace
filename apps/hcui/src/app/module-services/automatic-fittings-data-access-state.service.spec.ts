import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { AutomaticFittingsDataAccessStateService } from './automatic-fittings-data-access-state.service';
import { MockService } from 'ng-mocks';

describe('AutomaticFittingsDataAccessStateService', () => {
  const licenseFacadeStub = MockService(LicenseFacade, {
    featureDevNodeSolver$: EMPTY,
  });

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        AutomaticFittingsDataAccessStateService,
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,
        },
      ],
    })
  );

  it('should set featureDevNodeSolver$ with the featureDevNodeSolver$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevNodeSolver$ = of(true);

    const service: AutomaticFittingsDataAccessStateService = TestBed.inject(AutomaticFittingsDataAccessStateService);
    let result = false;
    service.featureDevNodeSolver$.subscribe((res) => (result = res));

    expect(result).toEqual(true);
  });

});
