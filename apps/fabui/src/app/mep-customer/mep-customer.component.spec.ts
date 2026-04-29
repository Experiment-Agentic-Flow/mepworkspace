import { TestBed } from '@angular/core/testing';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { BehaviorSubject } from 'rxjs';
import { MepCustomerComponent } from './mep-customer.component';

describe('MepCustomerComponent', () => {
  let allCustomerSubject: BehaviorSubject<Customer[]>;
  let currentCustomerSubject: BehaviorSubject<Customer>;
  let licenseSubject: BehaviorSubject<TrimbleLicense | null>;
  let customerFacade: Pick<CustomerFacade, 'allCustomer$' | 'customer$'>;
  let licenseFacade: Pick<LicenseFacade, 'license$' | 'newCustomerSelection' | 'sameCustomerSelection'>;

  const buildCustomer = (overrides: Partial<Customer>): Customer => ({
    accountId: 'account-id',
    accountName: 'Default Customer',
    expiration: '2099-01-01',
    sku: 'DEFAULT-SKU',
    uuid: 'uuid',
    productName: 'Product',
    ...overrides,
  });

  beforeEach(async () => {
    allCustomerSubject = new BehaviorSubject<Customer[]>([]);
    currentCustomerSubject = new BehaviorSubject<Customer>(null);
    licenseSubject = new BehaviorSubject<TrimbleLicense | null>(null);

    customerFacade = {
      allCustomer$: allCustomerSubject.asObservable(),
      customer$: currentCustomerSubject.asObservable(),
    };

    licenseFacade = {
      license$: licenseSubject.asObservable(),
      newCustomerSelection: jest.fn(),
      sameCustomerSelection: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [MepCustomerComponent],
      providers: [
        { provide: CustomerFacade, useValue: customerFacade },
        { provide: LicenseFacade, useValue: licenseFacade },
      ],
    }).compileComponents();
  });

  it('should create and sort customers, selecting the first sorted customer by default', () => {
    const fixture = TestBed.createComponent(MepCustomerComponent);
    const subject = fixture.componentInstance;

    const zeta = buildCustomer({ accountId: '2', accountName: 'Zeta Industries', sku: 'A' });
    const alpha = buildCustomer({ accountId: '1', accountName: 'Alpha Industries', sku: 'B' });

    allCustomerSubject.next([zeta, alpha]);

    expect(subject).toBeTruthy();
    expect(subject.customers.map((customer) => customer.accountName)).toEqual(['Alpha Industries', 'Zeta Industries']);
    expect(subject.selectedCustomer.accountId).toBe('1');
  });

  it('should set selectedCustomer when value changes', () => {
    const fixture = TestBed.createComponent(MepCustomerComponent);
    const subject = fixture.componentInstance;

    const customer = buildCustomer({ accountId: '3', accountName: 'New Customer', sku: 'C' });

    subject.onValueChanged(customer);

    expect(subject.selectedCustomer).toEqual(customer);
  });

  it('should dispatch mousedown to open ng-select when clicking select root', () => {
    const fixture = TestBed.createComponent(MepCustomerComponent);
    const subject = fixture.componentInstance;

    const dispatchEvent = jest.fn();
    const clickEvent = {
      target: {
        localName: 'ng-select',
        firstElementChild: {
          dispatchEvent,
        },
      },
    };

    subject.onSelectClicked(clickEvent);

    expect(dispatchEvent).toHaveBeenCalledWith(subject.mousedownEvent);
  });

  it('should ignore click when target is not ng-select', () => {
    const fixture = TestBed.createComponent(MepCustomerComponent);
    const subject = fixture.componentInstance;

    const dispatchEvent = jest.fn();
    const clickEvent = {
      target: {
        localName: 'button',
        firstElementChild: {
          dispatchEvent,
        },
      },
    };

    subject.onSelectClicked(clickEvent);

    expect(dispatchEvent).not.toHaveBeenCalled();
  });

  it('should call sameCustomerSelection when selecting same customer and license already exists', () => {
    const fixture = TestBed.createComponent(MepCustomerComponent);
    const subject = fixture.componentInstance;

    const customer = buildCustomer({ accountId: '11', accountName: 'Acme', sku: 'SKU-1' });
    subject.selectedCustomer = customer;
    subject.previousCustomer = buildCustomer({ accountId: '11', accountName: 'Acme', sku: 'SKU-1' });
    licenseSubject.next({
      id: 'license-id',
      productSku: 'SKU-1',
      features: [],
      accountId: '11',
      uuid: 'license-uuid',
      expires: new Date('2099-01-01'),
    });

    subject.onCompanySelectionFormSubmit({});

    expect(licenseFacade.sameCustomerSelection).toHaveBeenCalledTimes(1);
    expect(licenseFacade.newCustomerSelection).not.toHaveBeenCalled();
    expect(subject.showBusy).toBe(false);
  });

  it('should call newCustomerSelection when selecting same customer and no license loaded', () => {
    const fixture = TestBed.createComponent(MepCustomerComponent);
    const subject = fixture.componentInstance;

    const customer = buildCustomer({ accountId: '12', accountName: 'Acme 2', sku: 'SKU-2' });
    subject.selectedCustomer = customer;
    subject.previousCustomer = buildCustomer({ accountId: '12', accountName: 'Acme 2', sku: 'SKU-2' });
    licenseSubject.next(null);

    subject.onCompanySelectionFormSubmit({});

    expect(licenseFacade.newCustomerSelection).toHaveBeenCalledWith(customer);
    expect(licenseFacade.sameCustomerSelection).not.toHaveBeenCalled();
    expect(subject.showBusy).toBe(false);
  });

  it('should set busy and call newCustomerSelection for different customer selection', () => {
    const fixture = TestBed.createComponent(MepCustomerComponent);
    const subject = fixture.componentInstance;

    const newCustomer = buildCustomer({ accountId: '20', accountName: 'Different', sku: 'SKU-NEW' });
    subject.selectedCustomer = newCustomer;
    subject.previousCustomer = buildCustomer({ accountId: '21', accountName: 'Current', sku: 'SKU-OLD' });

    subject.onCompanySelectionFormSubmit({});

    expect(subject.showBusy).toBe(true);
    expect(licenseFacade.newCustomerSelection).toHaveBeenCalledWith(newCustomer);
    expect(licenseFacade.sameCustomerSelection).not.toHaveBeenCalled();
  });

  it('should emit unsubscribe signal on destroy', () => {
    const fixture = TestBed.createComponent(MepCustomerComponent);
    const subject = fixture.componentInstance;
    const nextSpy = jest.spyOn(subject.unsubscribe$, 'next');

    subject.ngOnDestroy();

    expect(nextSpy).toHaveBeenCalledTimes(1);
  });
});
