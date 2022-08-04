import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';

import { SharedAnnotationsDataAccessStateService } from './shared-annotations-data-access-state.service';
import { NotifyDetachedWindowService } from '@hcworkspace/shared/annotations/feature';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { hot } from 'jasmine-marbles';

describe('SharedAnnotationsDataAccessStateService', () => {
  let service: SharedAnnotationsDataAccessStateService;

  const mepAuthStub = {
    userId$: of('a1'),
    userName$: of('b2'),
  };

  const licenseFacadeStub = <any>{
    featureFlagData$: of(),
  };
  const notifyService = {
    notifyDetachedWindows() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthStub },
        { provide: NotifyDetachedWindowService, useFactory: () => notifyService },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    service = TestBed.inject(SharedAnnotationsDataAccessStateService);
    expect(service).toBeTruthy();
  });

  it('should set value for userId$', () => {
    service = TestBed.inject(SharedAnnotationsDataAccessStateService);
    let result;
    service.userId$.subscribe((value) => (result = value));

    expect(result).toEqual('a1');
  });

  it('should set value for userName$', () => {
    service = TestBed.inject(SharedAnnotationsDataAccessStateService);
    let result;
    service.userName$.subscribe((value) => (result = value));

    expect(result).toEqual('b2');
  });

  it('should call notifyDetachedWindows() to notify detached window', () => {
    service = TestBed.inject(SharedAnnotationsDataAccessStateService);
    const notifyDetachedWindowService = TestBed.inject(NotifyDetachedWindowService);

    const notifyServiceSpy = spyOn(notifyDetachedWindowService, 'notifyDetachedWindows');
    service.notifyDetachedWindows();

    expect(notifyServiceSpy).toHaveBeenCalled();
  });

  describe('enableDetachedWindows$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_DetachedWindows: value } });
        const subject = TestBed.inject(SharedAnnotationsDataAccessStateService);
        expect(subject.enableDetachedWindows$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
