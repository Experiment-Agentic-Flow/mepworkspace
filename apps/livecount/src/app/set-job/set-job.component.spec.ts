import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute, ActivatedRouteSnapshot, ParamMap, Router } from '@angular/router';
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
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { ApplicationRef } from '@angular/core';

describe('SetJobComponent', () => {
  let component: SetJobComponent;
  let fixture: ComponentFixture<SetJobComponent>;

  let activatedRoute_paramMap: ReplaySubject<ParamMap>;
  let activatedRoute: ActivatedRoute;
  let customerFacade: CustomerFacade;
  let estimateDataService: EstimateDataService;
  let livecountJobsFacade: LivecountJobsFacade;
  let licenseFacade: LicenseFacade;
  let router: Router;

  beforeEach(async () => {
    activatedRoute = MockService(ActivatedRoute);
    activatedRoute_paramMap = new ReplaySubject<ParamMap>();
    jest.spyOn(activatedRoute, 'paramMap', 'get').mockReturnValue(activatedRoute_paramMap);
    activatedRoute.snapshot = new ActivatedRouteSnapshot();
    activatedRoute.snapshot.queryParams = {};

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

    livecountJobsFacade = MockService(LivecountJobsFacade);
    spyOnAllFunctions(livecountJobsFacade);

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
          provide: LivecountJobsFacade,
          useValue: livecountJobsFacade,
        },
        {
          provide: Router,
          useValue: router,
        },
      ],
    }).compileComponents();
  });

  async function initComponent() {
    fixture = TestBed.createComponent(SetJobComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // wait a task for promises in the constructor to resolve
    await new Promise<void>((resolve) => {
      setTimeout(() => {
        resolve();
      });
    });
  }

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  it('should load customers if they are NOT already loaded', async () => {
    customerFacade.loaded$ = of(false);
    await initComponent();
    expect(customerFacade.loadCustomers).toHaveBeenCalled();
  });

  it('should NOT load customers if they are already loaded', async () => {
    customerFacade.loaded$ = of(true);
    await initComponent();
    expect(customerFacade.loadCustomers).not.toHaveBeenCalled();
  });

  it('should not load jobs or redirect if NOT given an id the route', async () => {
    activatedRoute_paramMap.next({
      get: () => '',
    } as Partial<ParamMap> as ParamMap);

    await initComponent();

    expect(estimateDataService.getEstimateForUsersCustomers).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  describe('given an id in the route', () => {
    beforeEach(() => {
      activatedRoute_paramMap.next({
        get: () => 'test-job-id',
      } as Partial<ParamMap> as ParamMap);
    });

    it('should navigate to error page if getting the job throws an error', async () => {
      jest.spyOn(estimateDataService, 'getEstimateForUsersCustomers').mockReturnValue(throwError(() => '😭'));

      await initComponent();

      expect(TestBed.inject(Logger).error).toHaveBeenCalledWith('Failed to get job test-job-id', '😭');
      expect(livecountJobsFacade.setPendingJobToSelect).not.toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith([`/${ROUTE_PATHS.SET_JOB_ERROR}`], { replaceUrl: true });
    });

    it('should navigate to error page if job was not found', async () => {
      jest.spyOn(estimateDataService, 'getEstimateForUsersCustomers').mockReturnValue(of(null));

      await initComponent();

      expect(livecountJobsFacade.setPendingJobToSelect).not.toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith([`/${ROUTE_PATHS.SET_JOB_ERROR}`], { replaceUrl: true });
    });

    describe('if the job with that id has a customer assigned', () => {
      beforeEach(() => {
        (estimateDataService.getEstimateForUsersCustomers as jest.Mock).mockReturnValue(
          of({ id: 'test-job-id', customerId: 'test-customer-id' } as EstimateWithCustomerId)
        );
      });

      it('should set pending master job to select, if subJobId is not provided', async () => {
        activatedRoute.snapshot.queryParams = {}; // no subJobId provided
        await initComponent();
        expect(livecountJobsFacade.setPendingJobToSelect).toHaveBeenCalledWith(
          {
            id: 'test-job-id',
            customerId: 'test-customer-id',
          } as EstimateWithCustomerId,
          undefined,
          undefined
        );
      });

      it('should set pending sub job to select, if subJobId is provided', async () => {
        activatedRoute.snapshot.queryParams = { subJobId: 'test-sub-job-id', subJobName: 'Test SubJob' };
        await initComponent();
        expect(livecountJobsFacade.setPendingJobToSelect).toHaveBeenCalledWith(
          {
            id: 'test-job-id',
            customerId: 'test-customer-id',
          } as EstimateWithCustomerId,
          'test-sub-job-id',
          'Test SubJob'
        );
      });

      describe('if it is the same customer that is already selected', () => {
        beforeEach(() => {
          const customer = { accountId: 'test-customer-id' } as Customer;
          customerFacade.allCustomer$ = of([customer]);
          customerFacade.customer$ = of(customer);
        });

        it('if license is already loaded, that customer should be selected as the same', async () => {
          licenseFacade.license$ = of({} as TrimbleLicense);

          await initComponent();

          expect(licenseFacade.sameCustomerSelection).toHaveBeenCalled();
          expect(licenseFacade.newCustomerSelection).not.toHaveBeenCalled();
        });

        it('if license is NOT already loaded, that customer should be selected as new', async () => {
          licenseFacade.license$ = of(null);

          await initComponent();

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

        it('that customer should be selected as new', async () => {
          await initComponent();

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

        it('that customer should be selected as new', async () => {
          await initComponent();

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

      it('should set pending master job to select, if subJobId is not provided', async () => {
        activatedRoute.snapshot.queryParams = {}; // no subJobId provided
        await initComponent();
        expect(livecountJobsFacade.setPendingJobToSelect).toHaveBeenCalledWith(
          {
            id: 'test-job-id',
          } as EstimateWithCustomerId,
          undefined,
          undefined
        );
      });

      it('should set pending sub job to select, if subJobId is provided', async () => {
        activatedRoute.snapshot.queryParams = { subJobId: 'test-sub-job-id', subJobName: 'Test SubJob' };
        await initComponent();
        expect(livecountJobsFacade.setPendingJobToSelect).toHaveBeenCalledWith(
          {
            id: 'test-job-id',
          } as EstimateWithCustomerId,
          'test-sub-job-id',
          'Test SubJob'
        );
      });

      it('should navigate to customer selection', async () => {
        await initComponent();
        expect(router.navigate).toHaveBeenCalledWith([`/${ROUTE_PATHS.CUSTOMERS}`], { replaceUrl: true });
      });
    });
  });
});
