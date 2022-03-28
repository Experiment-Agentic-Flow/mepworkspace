import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { EstimateDataService, EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { EstimateWithCustomerId } from '@hcworkspace/shared/estimates/model';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { MockComponent, MockService } from 'ng-mocks';
import { NEVER, of, ReplaySubject } from 'rxjs';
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
    spyOnProperty(activatedRoute, 'paramMap', 'get').and.returnValue(activatedRoute_paramMap);

    customerFacade = MockService(CustomerFacade);
    spyOnAllFunctions(customerFacade);
    customerFacade.loaded$ = NEVER;
    customerFacade.allCustomer$ = NEVER;
    customerFacade.selectedCustomer$ = NEVER;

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
      declarations: [SetJobComponent, MockComponent(SpinnerDirective)],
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
    expect(customerFacade.loadAll).toHaveBeenCalled();
  });

  it('should NOT load customers if they are already loaded', () => {
    customerFacade.loaded$ = of(true);
    initComponent();
    expect(customerFacade.loadAll).not.toHaveBeenCalled();
  });

  describe('given an id in the route', () => {
    beforeEach(() => {
      activatedRoute_paramMap.next({
        get: () => 'test-job-id',
      } as Partial<ParamMap> as ParamMap);
    });

    it('should not select next estimate if job was not found', () => {
      (estimateDataService.getEstimateForUsersCustomers as jasmine.Spy).and.returnValue(of(null));
      initComponent();
      expect(estimatesFacade.setNextEstimate).not.toHaveBeenCalled();
    });

    describe('if the job with that id has a customer assigned', () => {
      beforeEach(() => {
        (estimateDataService.getEstimateForUsersCustomers as jasmine.Spy).and.returnValue(
          of({ id: 'test-job-id', customerId: 'test-customer-id' } as EstimateWithCustomerId)
        );
      });

      it('should set next estimate', () => {
        initComponent();
        expect(estimatesFacade.setNextEstimate).toHaveBeenCalledWith({
          id: 'test-job-id',
          customerId: 'test-customer-id',
        });
      });

      describe('if it is the same customer that is already selected', () => {
        beforeEach(() => {
          const selectedCustomer = { id: 'test-customer-id' } as Customer;
          customerFacade.allCustomer$ = of([selectedCustomer]);
          customerFacade.selectedCustomer$ = of(selectedCustomer);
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
          const customer = { id: 'test-customer-id' } as Customer;
          const selectedCustomer = { id: 'different-customer-id' } as Customer;
          customerFacade.allCustomer$ = of([selectedCustomer, customer]);
          customerFacade.selectedCustomer$ = of(selectedCustomer);
        });

        it('that customer should be selected as new', () => {
          initComponent();

          expect(licenseFacade.sameCustomerSelection).not.toHaveBeenCalled();
          expect(licenseFacade.newCustomerSelection).toHaveBeenCalled();
        });
      });

      describe('if a customer is not already selected', () => {
        beforeEach(() => {
          const customer = { id: 'test-customer-id' } as Customer;
          customerFacade.allCustomer$ = of([customer]);
          customerFacade.selectedCustomer$ = of(null);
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
        (estimateDataService.getEstimateForUsersCustomers as jasmine.Spy).and.returnValue(
          of({ id: 'test-job-id' } as EstimateWithCustomerId)
        );
      });

      it('should set next estimate', () => {
        initComponent();
        expect(estimatesFacade.setNextEstimate).toHaveBeenCalledWith({
          id: 'test-job-id',
        });
      });

      it('should navigate to customer selection', () => {
        initComponent();
        expect(router.navigate).toHaveBeenCalledWith([`/${ROUTE_PATHS.CUSTOMERS}`], { replaceUrl: true });
      });
    });
  });
});
