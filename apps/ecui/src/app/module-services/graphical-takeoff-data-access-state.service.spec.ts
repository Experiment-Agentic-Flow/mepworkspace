import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';

import { LiveCountGraphicalTakeoffDataAccessStateService } from './graphical-takeoff-data-access-state.service';

describe('GraphicalTakeoffDataAccessStateService', () => {
  let service: LiveCountGraphicalTakeoffDataAccessStateService;

  const mepAuthStub = {
    userId$: of('a1'),
    userName$: of('b2')
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthStub },
      ]
    });
    service = TestBed.inject(LiveCountGraphicalTakeoffDataAccessStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set value for userId$', () => {
    let result;
    service.userId$.subscribe(value => result = value);

    expect(result).toEqual('a1');
  });

  it('should set value for userName$', () => {
    let result;
    service.userName$.subscribe(value => result = value);

    expect(result).toEqual('b2');
  });
});
