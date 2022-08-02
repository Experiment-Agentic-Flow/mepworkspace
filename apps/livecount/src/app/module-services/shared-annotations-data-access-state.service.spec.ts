import { TestBed } from '@angular/core/testing';
import { NotifyDetachedWindowService } from '@hcworkspace/shared/annotations/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { of } from 'rxjs';

import { SharedAnnotationsDataAccessStateService } from './shared-annotations-data-access-state.service';

describe('SharedAnnotationsDataAccessStateService', () => {
  let service: SharedAnnotationsDataAccessStateService;

  const mepAuthStub = {
    userId$: of('a1'),
    userName$: of('b2'),
  };

  const licenseFacadeStub = <any>{
    featureFlagData$: of({ TruEst_LC_DetachedWindows: true }),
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
    service = TestBed.inject(SharedAnnotationsDataAccessStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set value for userId$', () => {
    let result;
    service.userId$.subscribe((value) => (result = value));

    expect(result).toEqual('a1');
  });

  it('should set value for userName$', () => {
    let result;
    service.userName$.subscribe((value) => (result = value));

    expect(result).toEqual('b2');
  });

  it('should call notifyDetachedWindows() to notify detached window ', () => {
    const notifyDetachedWindowService = TestBed.inject(NotifyDetachedWindowService);

    const notifyServiceSpy = spyOn(notifyDetachedWindowService, 'notifyDetachedWindows');
    service.notifyDetachedWindows();

    expect(notifyServiceSpy).toHaveBeenCalled();
  });

  describe('enableDetachedWindows$', () => {
    it(`should provide true when TruEst_LC_DetachedWindows is true`, () => {
      const licenseFacadeStub = TestBed.inject(LicenseFacade);
      licenseFacadeStub.featureFlagData$ = of(<any>{ TruEst_LC_DetachedWindows: true });
      service.enableDetachedWindows$.subscribe((data) => {
        expect(data).toBeTruthy();
      });
    });
  });
});
