import { TestBed } from '@angular/core/testing';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ProjectsFeatureStateService } from './projects-feature-state.service';
import { of, EMPTY } from 'rxjs';

describe('ProjectsFeatureStateService', () => {
  const LicenseFacadeStub = <any>{
    license$: of({
      accountId: '123456',
    }),
  };

  const customerFacadeStub = <any>{
    get sku$() {return EMPTY}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectsFeatureStateService,
        { provide: LicenseFacade, useFactory: () => LicenseFacadeStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
      ],
    });
  });

  describe('accountId$', () => {
    it('should provide "the license account id"', () => {
      const subject = TestBed.inject(ProjectsFeatureStateService);
      const emits = [];
      subject.accountId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('123456');
    });
  });

  describe('isTrialUser$', () => {
    it('should provide true if the sku is SOF-TRUEST-TRIAL', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      spyOnProperty(customerFacade, 'sku$').and.returnValue(of('SOF-TRUEST-TRIAL'));
      const subject = TestBed.inject(ProjectsFeatureStateService);
      const emits = [];
      subject.isTrialUser$.subscribe((e) => emits.push(e));
      expect(emits[0]).toBeTruthy();
    });

    it('should provide false if the sku is TEST', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      spyOnProperty(customerFacade, 'sku$').and.returnValue(of('TEST'));
      const subject = TestBed.inject(ProjectsFeatureStateService);
      const emits = [];
      subject.isTrialUser$.subscribe((e) => emits.push(e));
      expect(emits[0]).toBeFalsy();
    });
  });
});
