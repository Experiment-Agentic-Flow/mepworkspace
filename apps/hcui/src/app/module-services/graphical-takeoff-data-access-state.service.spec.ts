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

  beforeEach(() => {
    notifyDetachedWindowService = MockService(NotifyDetachedWindowService);
    spyOnAllFunctions(notifyDetachedWindowService);

    TestBed.configureTestingModule({
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthStub },
        { provide: LicenseFacade, useFactory: () => {} },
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

  it('should call notifyDetachedWindowService.notifyActiveAnnotationsUpdated() to notify detached window', () => {
    service.notifyActiveAnnotationsUpdated();

    expect(notifyDetachedWindowService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
  });
});
