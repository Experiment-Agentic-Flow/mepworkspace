import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { EstimateDataService, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { EstimateWithCustomerId } from '@hcworkspace/shared/estimating/estimates/model';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { MockDirective, MockService } from 'ng-mocks';
import { NEVER, of, ReplaySubject, throwError } from 'rxjs';
import { ROUTE_PATHS } from '../app.constants';
import { SetJobComponent } from './set-job.component';

describe('SetJobComponent', () => {
  let component: SetJobComponent;
  let fixture: ComponentFixture<SetJobComponent>;

  let activatedRoute_paramMap: ReplaySubject<ParamMap>;
  let activatedRoute: ActivatedRoute;
  let customerFacade: CustomerFacade;
  let estimateDataService: EstimateDataService;
  let estimatesFacade: EstimatesFacade;
  let licenseFacade: LicenseFacade;
  let router: Router;

  beforeEach(async () => {
    activatedRoute = MockService(ActivatedRoute);
    activatedRoute_paramMap = new ReplaySubject<ParamMap>();
    jest.spyOn(activatedRoute, 'paramMap', 'get').mockReturnValue(activatedRoute_paramMap);

    customerFacade = MockService(CustomerFacade);
    spyOnAllFunctions(customerFacade);
    customerFacade.loaded$ = NEVER;
    customerFacade.allCustomer$ = NEVER;
    customerFacade.customer$ = NEVER;

    estimateDataService = MockService(EstimateDataService);
    spyOnAllFunctions(estimateDataService);

    licenseFacade = MockService(LicenseFacade);
    licenseFacade.license$ = NEVER;
    spyOnAllFunctions(licenseFacade);

    estimatesFacade = MockService(EstimatesFacade);
    spyOnAllFunctions(estimatesFacade);

    router = MockService(Router);
    spyOnAllFunctions(router);

    await TestBed.configureTestingModule({
      imports: [],
      declarations: [SetJobComponent, MockDirective(SpinnerDirective)],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: activatedRoute,
        },
        {
          provide: CustomerFacade,
          useValue: customerFacade,
        },
        {
          provide: EstimateDataService,
          useValue: estimateDataService,
        },
        {
          provide: LicenseFacade,
          useValue: licenseFacade,
        },
        {
          provide: EstimatesFacade,
          useValue: estimatesFacade,
        },
        {
          provide: Router,
          useValue: router,
        },
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(SetJobComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should load customers if they are NOT already loaded', () => {
    customerFacade.loaded$ = of(false);
    initComponent();
    expect(customerFacade.loadCustomers).toHaveBeenCalled();
  });

  it('should NOT load customers if they are already loaded', () => {
    customerFacade.loaded$ = of(true);
    initComponent();
    expect(customerFacade.loadCustomers).not.toHaveBeenCalled();
  });

  it('should not load jobs or redirect if NOT given an id the route', () => {
    activatedRoute_paramMap.next({
      get: () => '',
    } as Partial<ParamMap> as ParamMap);

    initComponent();

    expect(estimateDataService.getEstimateForUsersCustomers).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  describe('given an id in the route', () => {
    beforeEach(() => {
      activatedRoute_paramMap.next({
        get: () => 'test-job-id',
      } as Partial<ParamMap> as ParamMap);
    });

    it('should navigate to error page if getting the job throws an error', () => {
      (estimateDataService.getEstimateForUsersCustomers as jest.Mock).mockReturnValue(throwError(null));

      initComponent();

      expect(TestBed.inject(Logger).error).toHaveBeenCalledWith('Failed to get estimate test-job-id');
      expect(estimatesFacade.setNextEstimate).not.toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith([`/${ROUTE_PATHS.SET_JOB_ERROR}`], { replaceUrl: true });
    });

    it('should navigate to error page if job was not found', () => {
      (estimateDataService.getEstimateForUsersCustomers as jest.Mock).mockReturnValue(of(null));

      initComponent();

      expect(estimatesFacade.setNextEstimate).not.toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith([`/${ROUTE_PATHS.SET_JOB_ERROR}`], { replaceUrl: true });
    });

    describe('if the job with that id has a customer assigned', () => {
      beforeEach(() => {
        (estimateDataService.getEstimateForUsersCustomers as jest.Mock).mockReturnValue(
          of({ id: 'test-job-id', customerId: 'test-customer-id' } as EstimateWithCustomerId)
        );
      });

      it('should set next estimate', () => {
        initComponent();
        expect(estimatesFacade.setNextEstimate).toHaveBeenCalledWith({
          id: 'test-job-id',
          customerId: 'test-customer-id',
        } as EstimateWithCustomerId);
      });

      describe('if it is the same customer that is already selected', () => {
        beforeEach(() => {
          const customer = { accountId: 'test-customer-id' } as Customer;
          customerFacade.allCustomer$ = of([customer]);
          customerFacade.customer$ = of(customer);
        });

        it('if license is already loaded, that customer should be selected as the same', () => {
          licenseFacade.license$ = of({} as TrimbleLicense);

          initComponent();

          expect(licenseFacade.sameCustomerSelection).toHaveBeenCalled();
          expect(licenseFacade.newCustomerSelection).not.toHaveBeenCalled();
        });

        it('if license is NOT already loaded, that customer should be selected as new', () => {
          licenseFacade.license$ = of(null);

          initComponent();

          expect(licenseFacade.sameCustomerSelection).not.toHaveBeenCalled();
          expect(licenseFacade.newCustomerSelection).toHaveBeenCalled();
        });
      });

      describe('if it is a different customer from the one already selected', () => {
        beforeEach(() => {
          const customer = { accountId: 'test-customer-id' } as Customer;
          const currentCustomer = { accountId: 'different-customer-id' } as Customer;
          customerFacade.allCustomer$ = of([currentCustomer, customer]);
          customerFacade.customer$ = of(currentCustomer);
        });

        it('that customer should be selected as new', () => {
          initComponent();

          expect(licenseFacade.sameCustomerSelection).not.toHaveBeenCalled();
          expect(licenseFacade.newCustomerSelection).toHaveBeenCalled();
        });
      });

      describe('if a customer is not already selected', () => {
        beforeEach(() => {
          const customer = { accountId: 'test-customer-id' } as Customer;
          customerFacade.allCustomer$ = of([customer]);
          customerFacade.customer$ = of(null);
        });

        it('that customer should be selected as new', () => {
          initComponent();

          expect(licenseFacade.sameCustomerSelection).not.toHaveBeenCalled();
          expect(licenseFacade.newCustomerSelection).toHaveBeenCalled();
        });
      });
    });

    describe('if the job with that id does not have a customer assigned', () => {
      beforeEach(() => {
        (estimateDataService.getEstimateForUsersCustomers as jest.Mock).mockReturnValue(
          of({ id: 'test-job-id' } as EstimateWithCustomerId)
        );
      });

      it('should set next estimate', () => {
        initComponent();
        expect(estimatesFacade.setNextEstimate).toHaveBeenCalledWith({
          id: 'test-job-id',
        } as EstimateWithCustomerId);
      });

      it('should navigate to customer selection', () => {
        initComponent();
        expect(router.navigate).toHaveBeenCalledWith([`/${ROUTE_PATHS.CUSTOMERS}`], { replaceUrl: true });
      });
    });
  });
});
