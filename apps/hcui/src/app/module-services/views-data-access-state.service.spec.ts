import { TestBed } from '@angular/core/testing';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';
import { ViewsDataAccessStateService } from './views-data-access-state.service';

describe('ViewsDataAccessStateService', () => {
  const customerFacadeStub = <any>{
    customer$: of({ accountId: 'accountId' }),
  };
  const mepAuthenticateFacadeStub = <any>{
    userId$: of('user-id'),
    userName$: of('user-name'),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ViewsDataAccessStateService,
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ViewsDataAccessStateService);
    expect(subject).toBeTruthy();
  });

  describe('userId$', () => {
    ['user-id-1', 'user-id-2'].forEach((value) =>
      it(`should provide value (${value}) in userId$`, () => {
        const mepAuthenticateFacadeStub = TestBed.inject(MepAuthenticateFacade) as MepAuthenticateFacade;
        mepAuthenticateFacadeStub.userId$ = of(value);
        const subject = TestBed.inject(ViewsDataAccessStateService);
        subject.userId$.subscribe((token) => expect(token).toEqual(value));
      })
    );
  });

  describe('userName$', () => {
    ['user1', 'user2'].forEach((value) =>
      it(`should provide value (${value}) in userName$`, () => {
        const mepAuthenticateFacadeStub = TestBed.inject(MepAuthenticateFacade) as MepAuthenticateFacade;
        mepAuthenticateFacadeStub.userId$ = of(value);
        const subject = TestBed.inject(ViewsDataAccessStateService);
        subject.userId$.subscribe((token) => expect(token).toEqual(value));
      })
    );
  });

  describe('customerId$', () => {
    ['org-id-1', 'org-id-2'].forEach((value) =>
      it(`should provide value (${value}) in customerId$`, () => {
        const customerFacadeStub = TestBed.inject(CustomerFacade) as CustomerFacade;
        customerFacadeStub.customer$ = of(<any>{ accountId: value });
        const subject = TestBed.inject(ViewsDataAccessStateService);
        subject.customerId$.subscribe((customerId) => expect(customerId).toEqual(value));
      })
    );
  });
});
