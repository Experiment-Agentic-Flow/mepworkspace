import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NotifyDetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { GraphicalTakeoffDataAccessStateService } from './graphical-takeoff-data-access-state.service';

describe('GraphicalTakeoffDataAccessStateService', () => {
  let service: GraphicalTakeoffDataAccessStateService;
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
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: NotifyDetachedWindowService, useValue: notifyDetachedWindowService },
      ],
    });
    service = TestBed.inject(GraphicalTakeoffDataAccessStateService);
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

  describe('enableDetachedWindows$', () => {
    it(`should provide true when TruEst_LC_DetachedWindows is true`, () => {
      const licenseFacadeStub = TestBed.inject(LicenseFacade);
      licenseFacadeStub.featureFlagData$ = of(<any>{ TruEst_LC_DetachedWindows: true });
      const subject = TestBed.inject(GraphicalTakeoffDataAccessStateService);
      subject.enableDetachedWindows$.subscribe((data) => {
        expect(data).toBeTruthy();
      });
    });
  });

  it('should call notifyDetachedWindowService.notifyActiveAnnotationsUpdated() to notify detached window', () => {
    service.notifyActiveAnnotationsUpdated();

    expect(notifyDetachedWindowService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
  });
});
