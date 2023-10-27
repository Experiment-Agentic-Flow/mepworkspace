import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { DrawingsDataAccessStateService } from './drawings-data-access-state.service';

describe('DrawingsDataAccessStateService', () => {
  let mepAuthenticateFacadeStub: MepAuthenticateFacade;

  beforeEach(() => {
    mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
      userId$: EMPTY,
      sessionToken$: EMPTY,
      validAuthentication$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        DrawingsDataAccessStateService,
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
      ],
    });
  });

  it('should be created', () => {
    const service: DrawingsDataAccessStateService = TestBed.inject(DrawingsDataAccessStateService);
    expect(service).toBeTruthy();
  });

  it('loadAnnotationsForDrawing should do nothing', () => {
    const service: DrawingsDataAccessStateService = TestBed.inject(DrawingsDataAccessStateService);
    expect(service.loadAnnotationsForDrawing('')).toBeUndefined();
  });
});
