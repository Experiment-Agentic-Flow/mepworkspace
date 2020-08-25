
import { Router } from "@angular/router";
import { TestBed, inject } from "@angular/core/testing";
import { OrchestrationEffects } from "./orchestration.effects";
import { provideMockActions } from "@ngrx/effects/testing";
import { Observable, of } from "rxjs";
import { hot, getTestScheduler } from "jasmine-marbles";
import { LogoutSuccess, AuthFacade, LicenseLoadError, CustomerSelected, CustomerLoadError,
  CustomerSelectedError, TrialRequestSuccess, TrialRequestError, LicenseFacade, SendGainsightInfo } from "@hcworkspace/persist";
import { EstimateSelected, EstimateCreated, LoadEstimate, ApiErrorEstimates, EstimateDuplicated } from '@hcworkspace/hcui/estimates/data-access';
import { ApiErrorCloseout } from '@hcworkspace/hcui/closeout/data-access';
import { ApplyPricingUpdateSuccess } from "@hcworkspace/summary";
import { MepCredentialService } from "@hcworkspace/mepauthenticate";
import { Customer } from "@hcworkspace/data-models/estimate-models";
import { EstimateViewModel, DuplicateEstimateViewModel } from '@hcworkspace/hcui/estimates/data-access';
import { ApiErrorTakeoff, TakeoffSetCustomSize } from "@hcworkspace/hcui/takeoff/data-access";
import { ReadyForGainsightCall } from "@hcworkspace/application-settings";
import { CustomSizeAdded } from "@hcworkspace/hcui/picklist/data-access";


describe('Orchestration effects', () => {

  let subject: OrchestrationEffects;
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {

    const router: Router = <any>{
      navigate() { }
    };
    const credentialsService = {
      get logoutUrl() { return ''; }
    }

    TestBed.configureTestingModule({
      providers: [
        OrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: MepCredentialService, useFactory: () => credentialsService },
        { provide: AuthFacade, useValue: <any>{}},
        { provide: LicenseFacade, useValue: <any>{} },
        provideMockActions(() => actions$)
      ]
    });
  });

  it('should be created', inject([OrchestrationEffects], (service: OrchestrationEffects) => {
    expect(service).toBeTruthy();
  }));

  describe('navigateToEstimateSetup$', () => {
    it('should redirect to estimate-setup/drawings when the EstimateCreated action is dispatched and the scheduleitems feature flag is true', () => {
      const router = TestBed.get(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(true);

      const estimateCreated: EstimateCreated = new EstimateCreated(<any>{});
      actions$ = hot('--a', { a: estimateCreated });

      const subject = TestBed.get(OrchestrationEffects);
      subject.navigateToEstimateSetup$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['estimate-setup/drawings'], { state: { waitForResolver: false } });
    });

    it('should redirect to drawings when the EstimateCreated action is dispatched and the scheduleitems feature flag is false', () => {
      const router = TestBed.get(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(false);

      const estimateSelected: EstimateCreated = new EstimateCreated(<any>{});
      actions$ = hot('--a', { a: estimateSelected });

      const subject = TestBed.get(OrchestrationEffects);
      subject.navigateToEstimateSetup$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: false } });
    });

    it('should redirect to estimate-setup/drawings when the EstimateDuplicated action is dispatched and the scheduleitems feature flag is true', () => {
      const router = TestBed.get(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(true);

      const model = new EstimateViewModel('test');
      const duplicateModel = new DuplicateEstimateViewModel('test', 'user','en');

      const estimateDuplicated: EstimateDuplicated = new EstimateDuplicated(duplicateModel, model);
      actions$ = hot('--a', { a: estimateDuplicated });

      const subject = TestBed.get(OrchestrationEffects);

      subject.navigateToEstimateSetup$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['estimate-setup/drawings'], { state: { waitForResolver: false } });
    });

    it('should redirect to drawings when the EstimateDuplicated action is dispatched and the scheduleitems feature flag is false', () => {
      const router = TestBed.get(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(false);

      const model = new EstimateViewModel('test');

      const duplicateModel = new DuplicateEstimateViewModel('test', 'user','en');

      const estimateDuplicated: EstimateDuplicated = new EstimateDuplicated(duplicateModel, model);
      actions$ = hot('--a', { a: estimateDuplicated });

      const subject = TestBed.get(OrchestrationEffects);

      subject.navigateToEstimateSetup$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: false } });
    });
  });

  describe('navigateFromEstimateSelectedToDrawings$', () => {
    it('should redirect to drawings when the EstimateSelected action is dispatched and the scheduleitems feature flag is false', () => {
      const router = TestBed.get(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(false);

      const estimateSelected: EstimateSelected = new EstimateSelected('id');
      actions$ = hot('--a', { a: estimateSelected });

      const subject = TestBed.get(OrchestrationEffects);

      subject.navigateFromEstimateSelectedToDrawings$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: true } });
    });

    it('should redirect to drawings when the EstimateSelected action is dispatched and the scheduleitems feature flag is true', () => {
      const router = TestBed.get(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(true);

      const estimateSelected: EstimateSelected = new EstimateSelected('id');
      actions$ = hot('--a', { a: estimateSelected });

      const subject = TestBed.get(OrchestrationEffects);

      subject.navigateFromEstimateSelectedToDrawings$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: true } });
    });
  });

  describe('Redirects', () => {
    it('should redirect to the logout page when LogoutSuccess action is dispatched', (done) => {

      const authFacade = TestBed.get(AuthFacade);
      authFacade.isAuthenticated$ = of(false);

      const credentialsServiceStub = TestBed.get(MepCredentialService);
      spyOnProperty(credentialsServiceStub, 'logoutUrl').and.returnValue('logout-url')

      const router = TestBed.get(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.get(OrchestrationEffects);


      actions$ = hot('a', { a: new LogoutSuccess() });

      subject.loggedOut$.subscribe(() => {
        expect(routerSpy).toHaveBeenCalledWith(['externalRedirect', { externalUrl: 'logout-url' }]);
        done();
      });
      getTestScheduler().flush();
    });

    it('should redirect to estimates on customer selected', () => {

      const customer: Customer = {
        accountId: '123',
        accountName: 'foo',
        expiration: null,
        licenseState: 123,
        sku: 'sku',
        uuid: 'uuid'
      };


      const router = TestBed.get(Router);
      const routerSpy = spyOn(router, 'navigate');

      const customerSelected: CustomerSelected = new CustomerSelected(customer);
      actions$ = hot('a', { a: customerSelected });
      const subject = TestBed.get(OrchestrationEffects);

      expect(subject.navigateToEstimates$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['estimates'], { state: { from: 'customers' } });

    });

    it('should redirect to license error on customer load error', () => {
      const router = TestBed.get(Router);
      const routerSpy = spyOn(router, 'navigate');

      const customerLoadError: CustomerLoadError = new CustomerLoadError('id');
      actions$ = hot('a', { a: customerLoadError });

      const subject = TestBed.get(OrchestrationEffects);

      expect(subject.customerLoadError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['licenseError']);
    });

    it('should redirect to license error on customer select error', () => {
      const router = TestBed.get(Router);
      const routerSpy = spyOn(router, 'navigate');

      const customerSelectError: CustomerSelectedError = new CustomerSelectedError('id');
      actions$ = hot('a', { a: customerSelectError });

      const subject = TestBed.get(OrchestrationEffects);
      expect(subject.customerSelectError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['licenseError']);
    });

    it('should redirect to the login page on license load error', () => {
      const router = TestBed.get(Router);
      const routerSpy = spyOn(router, 'navigate');

      const licenseLoadError: LicenseLoadError = new LicenseLoadError('id');
      actions$ = hot('a', { a: licenseLoadError });

      const subject = TestBed.get(OrchestrationEffects);
      expect(subject.licenseLoadError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['login']);
    });

    it('should redirect to estimate on request trial success', () => {
      const router = TestBed.get(Router);
      const routerSpy = spyOn(router, 'navigate');

      const trialSuccess: TrialRequestSuccess = new TrialRequestSuccess();
      actions$ = hot('a', { a: trialSuccess });

      const subject = TestBed.get(OrchestrationEffects);
      expect(subject.trialRequestSucess$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['estimates']);
    });

    it('should redirect to license error on trial request error', () => {
      const router = TestBed.get(Router);
      const routerSpy = spyOn(router, 'navigate');

      const trialError: TrialRequestError = new TrialRequestError('any');
      actions$ = hot('a', { a: trialError });

      const subject = TestBed.get(OrchestrationEffects);

      expect(subject.createTrialError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['licenseError']);
    });

    it('should disptach an action to load the specified estimate after a price update has successfully been applied', () => {

      actions$ = hot('a', { a: new ApplyPricingUpdateSuccess('estimate-id') });
      const subject = TestBed.get(OrchestrationEffects);
      expect(subject.priceUpdateApplied$).toBeObservable(
        hot('a', { a: new LoadEstimate('estimate-id') })
      );
    });

  });

  it('should disptach an action to send gainsight info after the Company and Industry Settings are loaded', () => {
    actions$ = hot('a', { a: new ReadyForGainsightCall()  });
    const subject = TestBed.get(OrchestrationEffects);
    expect(subject.sendGainsightInfo$).toBeObservable(
      hot('a', { a: new SendGainsightInfo() })
    );
  });

  it('should dispatch an action to add in state the new custom size added after new size is created in takeoff', () => {
    const  sizes = ["1", "2", "3"];
    actions$ = hot('a', { a: new CustomSizeAdded(sizes, "1","7")  });
    const subject = TestBed.get(OrchestrationEffects);
    expect(subject.customSizeAdded$).toBeObservable(
      hot('a', { a: new TakeoffSetCustomSize("7") })
    );
  });

  describe('api errors', () => {

    it('should redirect to api error on estimates api error', () => {
      const router = TestBed.get(Router);
      spyOn(router, 'navigate');

      const authFacade = TestBed.get(AuthFacade);
      authFacade.isAuthenticated$ = of(true);

      const apiError: ApiErrorEstimates = new ApiErrorEstimates('any');
      actions$ = hot('--a', { a: apiError, b: true });
      const emits = [];

      const subject = TestBed.get(OrchestrationEffects);
      subject.apiError$.subscribe(e => emits.push(e));

      getTestScheduler().flush();

      expect(emits[0]).toEqual([apiError, true]);

      spyOn(subject, 'navigateApiError');
      subject.navigateApiError({ test: 'test' });
      expect(subject.navigateApiError).toHaveBeenCalled();

      expect(router.navigate).toHaveBeenCalledWith(['apiError'], Object({ queryParams: Object({ errorMessage: '{"payload":"any","type":"API Error Estimates"}' }) }));
    });

    it('should redirect to api error on closeout api error', () => {
      const authFacade = TestBed.get(AuthFacade);
      authFacade.isAuthenticated$ = of(true);

      const router = TestBed.get(Router);
      spyOn(router, 'navigate');

      const apiError: ApiErrorCloseout = new ApiErrorCloseout('any');
      actions$ = hot('--a', { a: apiError, b: true });
      const emits = [];

      const subject = TestBed.get(OrchestrationEffects);
      subject.apiError$.subscribe(e => emits.push(e));
      getTestScheduler().flush();

      expect(emits[0]).toEqual([apiError, true]);

      spyOn(subject, 'navigateApiError');
      subject.navigateApiError({});
      expect(subject.navigateApiError).toHaveBeenCalled();

      expect(router.navigate).toHaveBeenCalledWith(['apiError'], Object({ queryParams: Object({ errorMessage: '{"payload":"any","type":"API Error Closeout"}' }) }));
    });

    it('should redirect to api error on takeoff api error', () => {
      const authFacade = TestBed.get(AuthFacade);
      authFacade.isAuthenticated$ = of(true);

      const router = TestBed.get(Router);
      spyOn(router, 'navigate');

      const apiError: ApiErrorTakeoff = new ApiErrorTakeoff('any');
      actions$ = hot('--a', { a: apiError, b: true });
      const emits = [];

      const subject = TestBed.get(OrchestrationEffects);
      subject.apiError$.subscribe(e => emits.push(e));
      getTestScheduler().flush();

      expect(emits[0]).toEqual([apiError, true]);

      spyOn(subject, 'navigateApiError');
      subject.navigateApiError({});
      expect(subject.navigateApiError).toHaveBeenCalled();

      expect(router.navigate).toHaveBeenCalledWith(['apiError'], Object({ queryParams: Object({ errorMessage: '{"payload":"any","type":"API Error Takeoff"}' }) }));
    });

  });
});


