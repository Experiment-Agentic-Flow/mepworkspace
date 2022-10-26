import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NotifyDetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SharedAnnotationsDataAccessStateService } from './shared-annotations-data-access-state.service';

describe('SharedAnnotationsDataAccessStateService', () => {
  let sharedAnnotationsDataAccessStateService: SharedAnnotationsDataAccessStateService;
  let notifyDetachedWindowService: NotifyDetachedWindowService;

  const mepAuthStub = {
    userId$: of('a1'),
    userName$: of('b2'),
  };

  const licenseFacadeStub = <any>{
    featureFlagData$: of({ TruEst_LC_DetachedWindows: true }),
  };

  beforeEach(() => {
    notifyDetachedWindowService = MockService(NotifyDetachedWindowService);
    spyOnAllFunctions(notifyDetachedWindowService);

    TestBed.configureTestingModule({
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthStub },
        { provide: NotifyDetachedWindowService, useValue: notifyDetachedWindowService },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
    });
    sharedAnnotationsDataAccessStateService = TestBed.inject(SharedAnnotationsDataAccessStateService);
  });

  it('should be created', () => {
    expect(sharedAnnotationsDataAccessStateService).toBeTruthy();
  });

  it('should set value for userId$', () => {
    let result;
    sharedAnnotationsDataAccessStateService.userId$.subscribe((value) => (result = value));

    expect(result).toEqual('a1');
  });

  it('should set value for userName$', () => {
    let result;
    sharedAnnotationsDataAccessStateService.userName$.subscribe((value) => (result = value));

    expect(result).toEqual('b2');
  });

  it('should call notifyDetachedWindowService.notifyActiveAnnotationsUpdated() to notify detached window ', () => {
    sharedAnnotationsDataAccessStateService.notifyActiveAnnotationsUpdated();

    expect(notifyDetachedWindowService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
  });

  describe('enableDetachedWindows$', () => {
    it(`should provide true when TruEst_LC_DetachedWindows is true`, () => {
      const licenseFacadeStub = TestBed.inject(LicenseFacade);
      licenseFacadeStub.featureFlagData$ = of(<any>{ TruEst_LC_DetachedWindows: true });
      sharedAnnotationsDataAccessStateService.enableDetachedWindows$.subscribe((data) => {
        expect(data).toBeTruthy();
      });
    });
  });
});
