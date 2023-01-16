import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ProcurementProjectsStateService } from './procurement-projects-state.service';

describe('Service: ProjectsSharedStateService', () => {
  beforeEach(() => {
    const mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
      sessionToken$: EMPTY,
    });

    const projectsFacadeStub = MockService(ProjectsFacade, {
      selectedProject$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        ProcurementProjectsStateService,
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ProcurementProjectsStateService);
    expect(subject).toBeTruthy();
  });

  describe('licenseId$', () => {
    it('has an undefined licenseId$ property', () => {
      const subject = TestBed.inject(ProcurementProjectsStateService);
      expect(subject.license$).toBeUndefined();
    });
  });

  describe('userId$', () => {
    it('should provide the userId$ from the auth facade', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.userId$ = of(<any>{ userId: 'User id' });

      const subject = TestBed.inject(ProcurementProjectsStateService);
      const emits = [];
      subject.userId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({ userId: 'User id' });
    });
  });

  it('should set "sessionToken$" to value of "sessionToken$" observable in the mep authenticate facade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.sessionToken$ = of(<any>{ accessToken: 'Access Token' });

    const emits = [];
    const subject = TestBed.inject(ProcurementProjectsStateService);
    subject.sessionToken$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({ accessToken: 'Access Token' });
  });
});
