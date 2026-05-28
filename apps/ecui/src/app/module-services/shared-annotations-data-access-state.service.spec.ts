import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';

import { NotifyDetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedAnnotationsDataAccessStateService } from './shared-annotations-data-access-state.service';

describe('SharedAnnotationsDataAccessStateService', () => {
  let service: SharedAnnotationsDataAccessStateService;
  let notifyDetachedWindowServiceSpy: jasmine.SpyObj<NotifyDetachedWindowService>;

  const mepAuthStub = {
    userId$: of('a1'),
    userName$: of('b2'),
  };

  beforeEach(() => {
    notifyDetachedWindowServiceSpy = jasmine.createSpyObj('NotifyDetachedWindowService', [
      'notifyActiveAnnotationsUpdated',
    ]);

    TestBed.configureTestingModule({
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthStub },
        { provide: NotifyDetachedWindowService, useValue: notifyDetachedWindowServiceSpy },
      ],
    });

    service = TestBed.inject(SharedAnnotationsDataAccessStateService);
  });

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('userId$', () => {
    it('should emit userId when mepAuthenticateFacade provides userId', () => {
      let result: string | undefined;
      service.userId$.subscribe((value) => (result = value));

      expect(result).toEqual('a1');
    });
  });

  describe('userName$', () => {
    it('should emit userName when mepAuthenticateFacade provides userName', () => {
      let result: string | undefined;
      service.userName$.subscribe((value) => (result = value));

      expect(result).toEqual('b2');
    });
  });

  describe('notifyActiveAnnotationsUpdated', () => {
    it('should delegate to notifyDetachedWindowService when notifyActiveAnnotationsUpdated is called', () => {
      service.notifyActiveAnnotationsUpdated();

      expect(notifyDetachedWindowServiceSpy.notifyActiveAnnotationsUpdated).toHaveBeenCalledTimes(1);
    });
  });
});
