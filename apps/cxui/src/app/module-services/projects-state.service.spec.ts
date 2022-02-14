import { TestBed } from '@angular/core/testing';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ProjectsStateService } from './projects-state.service';

describe('Service: ProjectsSharedStateService', () => {
  beforeEach(() => {
    const LicenseFacadeStub = <any>{
      license$: of({
        accountId: '123456',
        sku: 'TEST_SKU',
        Uuid: '111',
      }),
    };
    const distributorManagementFacadeStub = MockService(DistributorManagementFacade, {
      loadMyDistributors() {},
      myDistributors$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        ProjectsStateService,
        { provide: LicenseFacade, useFactory: () => LicenseFacadeStub },
        { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ProjectsStateService);
    expect(subject).toBeTruthy();
  });

  describe('licenseId$', () => {
    it('should provide the license', () => {
      const subject = TestBed.inject(ProjectsStateService);
      const emits = [];
      subject.license$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({
        accountId: '123456',
        sku: 'TEST_SKU',
        Uuid: '111',
      });
    });
  });

  describe('userId$', () => {
    it('should provide the userId$', () => {
      const subject = TestBed.inject(ProjectsStateService);
      const emits = [];
      subject.userId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('111');
    });

    it('should provide undefined userId$ when license is undefined', () => {
      const lFacadeStub = TestBed.inject(LicenseFacade);
      lFacadeStub.license$ = of(null);

      const subject = TestBed.inject(ProjectsStateService);
      const emits = [];
      subject.userId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toBeUndefined();
    });
  });

  describe('myDistributors$', () => {
    it('should provide the myDistributors$', () => {
      const distributorManagementFacadeStub = TestBed.inject(DistributorManagementFacade);
      const distributors = <any>[{ name: 'First Distributor', distributorId: '1' }];

      distributorManagementFacadeStub.myDistributors$ = of(distributors);

      const subject = TestBed.inject(ProjectsStateService);
      const emits = [];
      subject.myDistributors$.subscribe((e) => emits.push(e));
      expect(emits[0].length).toEqual(1);
    });

    it('should provide undefined myDistributors$ when myDistributors is undefined', () => {
      const distributorManagementFacadeStub = TestBed.inject(DistributorManagementFacade);
      distributorManagementFacadeStub.myDistributors$ = of(null);

      const subject = TestBed.inject(ProjectsStateService);
      const emits = [];
      subject.myDistributors$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(null);
    });
  });
});
