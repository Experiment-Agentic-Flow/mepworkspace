import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { ViewsDataAccessStateService } from './views-data-access-state.service';

describe('ViewsDataAccessStateService', () => {
  let customerFacadeStub: { customer$: any };
  let mepAuthenticateFacadeStub: { userId$: any; userName$: any };

  beforeEach(() => {
    customerFacadeStub = { customer$: EMPTY };
    mepAuthenticateFacadeStub = { userId$: EMPTY, userName$: EMPTY };

    TestBed.configureTestingModule({
      providers: [
        ViewsDataAccessStateService,
        { provide: CustomerFacade, useValue: customerFacadeStub },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacadeStub },
      ],
    });
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      mepAuthenticateFacadeStub.userId$ = of('user-id');
      mepAuthenticateFacadeStub.userName$ = of('user-name');
      customerFacadeStub.customer$ = of({ accountId: 'accountId' });
      const subject = TestBed.inject(ViewsDataAccessStateService);
      expect(subject).toBeTruthy();
    });
  });

  describe('userId$', () => {
    it('should emit the current and updated userId when MepAuthenticateFacade userId$ emits', () => {
      const userIdSubject = new BehaviorSubject<string>('user-id-1');
      mepAuthenticateFacadeStub.userId$ = userIdSubject.asObservable();
      const subject = TestBed.inject(ViewsDataAccessStateService);

      const emitted: string[] = [];
      subject.userId$.subscribe((value) => emitted.push(value));

      userIdSubject.next('user-id-2');

      expect(emitted).toEqual(['user-id-1', 'user-id-2']);
    });
  });

  describe('userName$', () => {
    it('should emit the current and updated userName when MepAuthenticateFacade userName$ emits', () => {
      const userNameSubject = new BehaviorSubject<string>('user1');
      mepAuthenticateFacadeStub.userName$ = userNameSubject.asObservable();
      const subject = TestBed.inject(ViewsDataAccessStateService);

      const emitted: string[] = [];
      subject.userName$.subscribe((value) => emitted.push(value));

      userNameSubject.next('user2');

      expect(emitted).toEqual(['user1', 'user2']);
    });
  });

  describe('customerId$', () => {
    it('should emit the mapped accountId when CustomerFacade customer$ emits a customer', () => {
      const customerSubject = new BehaviorSubject<{ accountId: string }>({ accountId: 'org-id-1' });
      customerFacadeStub.customer$ = customerSubject.asObservable();
      const subject = TestBed.inject(ViewsDataAccessStateService);

      const emitted: string[] = [];
      subject.customerId$.subscribe((value) => emitted.push(value));

      customerSubject.next({ accountId: 'org-id-2' });

      expect(emitted).toEqual(['org-id-1', 'org-id-2']);
    });

    it('should emit undefined as customerId when customer$ emits a customer without accountId', () => {
      customerFacadeStub.customer$ = of(<any>{ accountId: undefined });
      const subject = TestBed.inject(ViewsDataAccessStateService);

      const emitted: (string | undefined)[] = [];
      subject.customerId$.subscribe((value) => emitted.push(value));

      expect(emitted).toEqual([undefined]);
    });
  });
});
