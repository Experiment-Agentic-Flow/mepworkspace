import { OrdersDataAccessStateService } from './orders-data-access-state.service';
import { EMPTY, of } from 'rxjs';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';

describe('Service: OrdersDataAccessStateService', () => {
  beforeEach(() => {
    const mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
      sessionToken$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        OrdersDataAccessStateService,
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(MepAuthenticateFacade);
    expect(subject).toBeTruthy();
  });

  describe('sessionToken$', () => {
    it('should provide the sessionToken$', () => {
      const mepAuthenticateFacadeStub = TestBed.inject(MepAuthenticateFacade);
      const sessionToken = <SessionToken>{ uuid: 'uuid-test', name: 'name-test', email: 'email-test' };

      mepAuthenticateFacadeStub.sessionToken$ = of(sessionToken);

      const emits = [];
      const subject = TestBed.inject(OrdersDataAccessStateService);

      subject.sessionToken$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(sessionToken);
    });

    it('should provide undefined sessionToken$ when sessionToken is undefined', () => {
      const mepAuthenticateFacadeStub = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacadeStub.sessionToken$ = of(null);

      const emits = [];
      const subject = TestBed.inject(OrdersDataAccessStateService);

      subject.sessionToken$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(null);
    });
  });
});
