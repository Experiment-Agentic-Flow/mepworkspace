import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ProcurementProjectsStateService } from './procurement-projects-state.service';

describe('Service: ProjectsSharedStateService', () => {
  beforeEach(() => {
    const LicenseFacadeStub = <any>{
      license$: of({
        accountId: '123456',
        sku: 'TEST_SKU',
        uuid: '111',
      }),
    };
    const mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
      sessionToken$: EMPTY,
    });

    const projectsFacadeStub = MockService(ProjectsFacade, {
      selectedProject$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        ProcurementProjectsStateService,
        { provide: LicenseFacade, useFactory: () => LicenseFacadeStub },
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
    it('should provide the license', () => {
      const subject = TestBed.inject(ProcurementProjectsStateService);
      const emits = [];
      subject.license$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({
        accountId: '123456',
        sku: 'TEST_SKU',
        uuid: '111',
      });
    });
  });

  describe('userId$', () => {
    it('should provide the userId$', () => {
      const subject = TestBed.inject(ProcurementProjectsStateService);
      const emits = [];
      subject.userId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('111');
    });

    it('should provide undefined userId$ when license is undefined', () => {
      const lFacadeStub = TestBed.inject(LicenseFacade);
      lFacadeStub.license$ = of(null);

      const subject = TestBed.inject(ProcurementProjectsStateService);
      const emits = [];
      subject.userId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toBeUndefined();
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
