import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { MepAuthenticateFacade } from '../+state/mep-authenticate.facade';
import { MepAuthenticateDataAccessConfig } from '../config/mep-authenticate-data-access.config';
import * as LogRocket from 'logrocket';
import { LogRocketService } from './log-rocket.service';

describe('LogRocketService', () => {
  let service: LogRocketService;
  let configStub: MepAuthenticateDataAccessConfig;

  beforeEach(() => {
    configStub = {
      logRocketKey: 'logRocketKeyId',
    } as MepAuthenticateDataAccessConfig;
    TestBed.configureTestingModule({
      providers: [
        LogRocketService,
        { provide: MepAuthenticateDataAccessConfig, useValue: configStub },
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              isLogRocketEnabled$: EMPTY,
              sessionToken$: EMPTY,
              logout() {
                return true;
              },
            }),
        },
      ],
    });
    service = TestBed.inject(LogRocketService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should enable LogRocket', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.sessionToken$ = of({
      name: 'test',
      email: 'test',
      uuid: 'test',
      expires: 'test',
      accessToken: 'test',
      jwt: 'test',
      roles: [],
    });
    mepAuthenticateFacade.isLogRocketEnabled$ = of(true);

    const service: LogRocketService = TestBed.inject(LogRocketService);

    const initSpy = spyOn(LogRocket, 'init').and.callFake(() => {});
    const identifySpy = spyOn(LogRocket, 'identify').and.callFake(() => {});
    service.initLogRocket();

    expect(initSpy).toHaveBeenCalled();
    expect(identifySpy).toHaveBeenCalled();
  });

  it('should not enable LogRocket when isLogRocketEnabled is false', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.sessionToken$ = of({
      name: 'test',
      email: 'test',
      uuid: 'test',
      expires: 'test',
      accessToken: 'test',
      jwt: 'test',
      roles: [],
    });
    mepAuthenticateFacade.isLogRocketEnabled$ = of(false);

    const service: LogRocketService = TestBed.inject(LogRocketService);

    const initSpy = spyOn(LogRocket, 'init').and.callFake(() => {});
    const identifySpy = spyOn(LogRocket, 'identify').and.callFake(() => {});
    service.initLogRocket();

    expect(initSpy).not.toHaveBeenCalled();
    expect(identifySpy).not.toHaveBeenCalled();
  });
});
