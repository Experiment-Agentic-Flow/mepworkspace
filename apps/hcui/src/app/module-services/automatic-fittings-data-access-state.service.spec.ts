import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AutomaticFittingsDataAccessStateService } from './automatic-fittings-data-access-state.service';

describe('AutomaticFittingsDataAccessStateService', () => {
  const mepAuthStub = {
    userId$: of('a1'),
    userName$: of('b2'),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthStub },
        AutomaticFittingsDataAccessStateService,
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
});
