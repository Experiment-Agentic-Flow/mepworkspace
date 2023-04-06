import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AutomaticFittingsDataAccessStateService } from './automatic-fittings-data-access-state.service';
import { MockService } from 'ng-mocks';

describe('AutomaticFittingsDataAccessStateService', () => {
  const mepAuthStub = {
    userId$: of('a1'),
    userName$: of('b2'),
  };
  const licenseFacadeStub = MockService(LicenseFacade, {
    featureDevNodeSolver$: EMPTY,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthStub },
        AutomaticFittingsDataAccessStateService,
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,
        },
      ],
    });
  });
  
  it('should set value for userId$', () => {
    let result;
    const service: AutomaticFittingsDataAccessStateService = TestBed.inject(AutomaticFittingsDataAccessStateService);
    service.userId$.subscribe((value) => (result = value));

    expect(result).toEqual('a1');
  });

  it('should set value for userName$', () => {
    let result;
    const service: AutomaticFittingsDataAccessStateService = TestBed.inject(AutomaticFittingsDataAccessStateService);
    service.userName$.subscribe((value) => (result = value));

    expect(result).toEqual('b2');
  });

  it('should set featureDevNodeSolver$ with the featureDevNodeSolver$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevNodeSolver$ = of(true);

    const service: AutomaticFittingsDataAccessStateService = TestBed.inject(AutomaticFittingsDataAccessStateService);
    let result = false;
    service.featureDevNodeSolver$.subscribe((res) => (result = res));

    expect(result).toEqual(true);
  });
});
