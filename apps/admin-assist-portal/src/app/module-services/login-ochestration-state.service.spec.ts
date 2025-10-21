import { TestBed } from '@angular/core/testing';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { LoginOrchestrationStateService } from './login-ochestration-state.service';

describe('LoginOrchestrationStateService', () => {
  beforeEach(() => {
    const customerFacadeStub = {
      get customer$() {
        return of(<any>{ id: 'accountId', name: 'accountName', sku: 'sku' });
      }
    } as any;

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationStateService,
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(LoginOrchestrationStateService);
    expect(subject).toBeTruthy();
  });

  it('should provide the customer', () => {
    const subject = TestBed.inject(LoginOrchestrationStateService);
    const emits = [];
    subject.customer$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual({ id: 'accountId', name: 'accountName', sku: 'sku' });
  });
});