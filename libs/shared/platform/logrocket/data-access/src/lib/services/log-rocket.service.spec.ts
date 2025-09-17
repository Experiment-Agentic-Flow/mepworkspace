import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';

import * as LogRocket from 'logrocket';
import { LogRocketService } from './log-rocket.service';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogRocketDataAccessConfig } from '../config/log-rocket-data-access.config';

describe('LogRocketService', () => {
  let service: LogRocketService;
  let configStub: LogRocketDataAccessConfig;

  beforeEach(() => {
    configStub = {
      logRocketKey: 'nrtgow/truest',
    } as LogRocketDataAccessConfig;
    TestBed.configureTestingModule({
      providers: [
        LogRocketService,
        { provide: LogRocketDataAccessConfig, useValue: configStub },
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              isLogRocketEnabled$: EMPTY,
              sessionToken$: EMPTY,
            }),
        },
      ],
    });
    service = TestBed.inject(LogRocketService);
  });
  afterEach(() => {
    jest.clearAllMocks();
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
    service.logRocketKey = 'nrtgow/truest';
    const initSpy = jest.spyOn(LogRocket, 'init').mockImplementation(() => {});
    const identifySpy = jest.spyOn(LogRocket, 'identify').mockImplementation(() => {});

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

    const initSpy = jest.spyOn(LogRocket, 'init').mockImplementation(() => {});
    const identifySpy = jest.spyOn(LogRocket, 'identify').mockImplementation(() => {});

    service.initLogRocket();

    expect(initSpy).not.toHaveBeenCalled();
    expect(identifySpy).not.toHaveBeenCalled();
  });

  ['https://esp.aptrinsic.com/rte/v1/command', 'https://bam.nr-data.net/jserrors/'].forEach((url) => {
    it('should return null  when requestSanitizer is called with excluded urls', () => {
      const service: LogRocketService = TestBed.inject(LogRocketService);
      const request = { url: url };

      const result = service.requestSanitizer(request);

      expect(result).toEqual(null);
    });
  });

  it('should return the request when requestSanitizer is called', () => {
    const service: LogRocketService = TestBed.inject(LogRocketService);
    const request = { url: 'data/test' };
    const result = service.requestSanitizer(request);

    expect(result).toEqual(request);
  });

  it('should call LogRocket.track when track is called', () => {
    const trackSpy = jest.spyOn(LogRocket, 'track').mockImplementation();

    service.track('test_event', { test: 'data' });

    expect(trackSpy).toHaveBeenCalledWith('test_event', { test: 'data' });
  });
});
