import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';

import { NotifyDetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { SharedAnnotationsDataAccessStateService } from './shared-annotations-data-access-state.service';

describe('SharedAnnotationsDataAccessStateService', () => {
  let sharedAnnotationsDataAccessStateService;
  let notifyDetachedWindowService;

  const mepAuthStub = {
    userId$: of('a1'),
    userName$: of('b2'),
  };

  const licenseFacadeStub = {
    featureFlagData$: of(),
  };

  beforeEach(() => {
    notifyDetachedWindowService = MockService(NotifyDetachedWindowService);
    spyOnAllFunctions(notifyDetachedWindowService);
    TestBed.configureTestingModule({
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthStub },
        { provide: NotifyDetachedWindowService, useFactory: () => notifyDetachedWindowService },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
    });
  });

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      sharedAnnotationsDataAccessStateService = TestBed.inject(SharedAnnotationsDataAccessStateService);
      expect(sharedAnnotationsDataAccessStateService).toBeTruthy();
    });
  });

  describe('userId$', () => {
    it('should set value for userId$', () => {
      sharedAnnotationsDataAccessStateService = TestBed.inject(SharedAnnotationsDataAccessStateService);
      let result;
      sharedAnnotationsDataAccessStateService.userId$.subscribe((value) => (result = value));

      expect(result).toEqual('a1');
    });
  });

  describe('userName$', () => {
    it('should set value for userName$', () => {
      sharedAnnotationsDataAccessStateService = TestBed.inject(SharedAnnotationsDataAccessStateService);
      let result;
      sharedAnnotationsDataAccessStateService.userName$.subscribe((value) => (result = value));

      expect(result).toEqual('b2');
    });
  });

  describe('notifyActiveAnnotationsUpdated', () => {
    it('should call notifyDetachedWindowService.notifyActiveAnnotationsUpdated() to notify detached window', () => {
      sharedAnnotationsDataAccessStateService = TestBed.inject(SharedAnnotationsDataAccessStateService);
      sharedAnnotationsDataAccessStateService.notifyActiveAnnotationsUpdated();

      expect(notifyDetachedWindowService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });
  });
});
