import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { CustomerActions, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { type Customer, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { firstValueFrom, Observable, of } from 'rxjs';
import { FabuiLoginLicenseOrchestrationEffects } from './login-license-orchestration.effects';

describe('FabuiLoginLicenseOrchestrationEffects', () => {
  let effects: FabuiLoginLicenseOrchestrationEffects;
  let actions$: Observable<any>;
  let mockRouter: jest.Mocked<Router>;

  const createCustomer = (overrides: Partial<Customer> = {}): Customer => ({
    accountId: 'ACC-1',
    accountName: 'Account 1',
    expiration: '2099-12-31T00:00:00Z',
    sku: 'SKU-1',
    uuid: 'uuid-1',
    productName: 'Product 1',
    ...overrides,
  });

  beforeEach(() => {
    mockRouter = {
      navigate: jest.fn().mockResolvedValue(true),
    } as any;

    TestBed.configureTestingModule({
      providers: [
        FabuiLoginLicenseOrchestrationEffects,
        provideMockActions(() => actions$),
        { provide: Router, useValue: mockRouter },
      ],
    });

    effects = TestBed.inject(FabuiLoginLicenseOrchestrationEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  it('should map newCustomerSelection to CustomerSelected', async () => {
    const customer = createCustomer({ accountId: 'ACC-100' });
    actions$ = of(LicenseActions.newCustomerSelection({ customer }));

    const result = await firstValueFrom(effects.customerSelection$);
    expect(result).toEqual(CustomerActions.CustomerSelected({ customer }));
  });

  it('should use customer licenseType when loading a license for selected customer', async () => {
    const customer = createCustomer({ accountId: 'ACC-200', licenseType: LicenseType.EmsPooled });
    actions$ = of(CustomerActions.CustomerSelected({ customer }));

    const result = await firstValueFrom(effects.loadLicenseForSelectedCustomer$);
    expect(result).toEqual(
      LicenseActions.loadLicense({
        customerId: 'ACC-200',
        licenseType: LicenseType.EmsPooled,
      })
    );
  });

  it('should fallback to EmsNamed when selected customer has no licenseType', async () => {
    const customer = createCustomer({ accountId: 'ACC-300', licenseType: undefined });
    actions$ = of(CustomerActions.CustomerSelected({ customer }));

    const result = await firstValueFrom(effects.loadLicenseForSelectedCustomer$);
    expect(result).toEqual(
      LicenseActions.loadLicense({
        customerId: 'ACC-300',
        licenseType: LicenseType.EmsNamed,
      })
    );
  });

  it('should navigate to apiError on LoadCustomersToSelectFailure', async () => {
    actions$ = of(CustomerActions.LoadCustomersToSelectFailure({ error: new Error('customers failed') }));

    await firstValueFrom(effects.loginLicenseFailure$);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['apiError']);
  });

  it('should navigate to apiError on NoCustomerAvailable', async () => {
    actions$ = of(CustomerActions.NoCustomerAvailable());

    await firstValueFrom(effects.loginLicenseFailure$);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['apiError']);
  });

  it('should navigate to apiError on loadLicenseFailure', async () => {
    actions$ = of(LicenseActions.loadLicenseFailure({ error: new Error('license failed') }));

    await firstValueFrom(effects.loginLicenseFailure$);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['apiError']);
  });
});
