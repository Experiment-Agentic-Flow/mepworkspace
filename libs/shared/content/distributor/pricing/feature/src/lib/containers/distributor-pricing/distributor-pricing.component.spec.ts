import { TestBed, waitForAsync } from '@angular/core/testing';
import { NavigationStart, Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DistributorPricingComponent } from './distributor-pricing.component';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { StateService } from '../../application-services/state.service';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';

@Component({ template: '' })
class StubComponent {}

describe('DistributorPricingComponent', () => {
  let router: Router;

  beforeEach(
    waitForAsync(() => {
      const routes: Routes = [
        {
          path: '',
          component: DistributorPricingComponent,
          children: [
            { path: 'summary', component: StubComponent },
            { path: 'summary/pricing', component: StubComponent },
            { path: 'summary/pricing/pricing-results', component: StubComponent },
          ],
        },
      ];

      const mockStateService = MockService(StateService, {
        startingBreadcrumb$: of([
          { name: 'estimate-name', path: '/summary' },
          { name: 'Summary', path: '/summary' },
        ]),
        pricingRoute: '/summary/pricing',
        priceResultsRoute: '/summary/pricing/pricing-results',
        featureDevBreadcrumbs$: of(false),
      });

      const mockPricingFacade = MockService(DistributorPricingFacade, {
        isApplyingPrices$: EMPTY,
        pricingRequestId$: EMPTY,
      });

      TestBed.configureTestingModule({
        imports: [RouterTestingModule.withRoutes(routes), TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
        declarations: [DistributorPricingComponent, StubComponent, MockComponent(MepBreadcrumbComponent)],
        providers: [
          { provide: DistributorPricingFacade, useFactory: () => mockPricingFacade },
          { provide: StateService, useFactory: () => mockStateService },
        ],
      }).compileComponents();

      router = TestBed.inject(Router);
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(DistributorPricingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Breadcrumbs', () => {
    it('should not show breadcrumb if page is not a summary pricing page', async () => {
      const fixture = TestBed.createComponent(DistributorPricingComponent);
      fixture.detectChanges();

      await fixture.ngZone.run(() => router.navigate(['summary']));
      fixture.detectChanges();

      const breadcrumbComponent = fixture.debugElement.query(By.directive(MepBreadcrumbComponent));
      expect(breadcrumbComponent).toBeNull();
    });

    it('should show breadcrumb if page is a summary pricing page', async () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translateObject = () => <any>'Summary';

      const fixture = TestBed.createComponent(DistributorPricingComponent);
      fixture.detectChanges();

      await fixture.ngZone.run(() => router.navigate(['summary/pricing']));
      fixture.detectChanges();

      const breadcrumbComponent = fixture.debugElement
        .query(By.directive(MepBreadcrumbComponent))
        .injector.get(MepBreadcrumbComponent);

      expect(breadcrumbComponent.breadcrumbList).toEqual([
        {
          name: 'estimate-name',
          path: '/summary',
        },
        {
          name: translocoService.translateObject('distributorPricing.priceSettingsPage.summary', {
            value: 'Summary',
          }),
          path: '/summary',
        },
        {
          id: 'pickSuppliers',
          name: translocoService.translateObject('distributorPricing.priceSettingsPage.priceSettings', {
            value: 'Price Settings',
          }),
          path: '/summary/pricing',
        },
      ]);
    });

    it('should show breadcrumb if page is a price results page', async () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translateObject = () => <any>'Summary';

      const fixture = TestBed.createComponent(DistributorPricingComponent);
      fixture.detectChanges();

      await fixture.ngZone.run(() => router.navigate(['summary/pricing/pricing-results']));
      fixture.detectChanges();

      const breadcrumbComponent = fixture.debugElement
        .query(By.directive(MepBreadcrumbComponent))
        .injector.get(MepBreadcrumbComponent);

      expect(breadcrumbComponent.breadcrumbList).toEqual([
        {
          name: 'estimate-name',
          path: '/summary',
        },
        {
          name: translocoService.translateObject('distributorPricing.priceSettingsPage.summary', {
            value: 'Summary',
          }),
          path: '/summary',
        },
        {
          id: 'pickSuppliers',
          name: translocoService.translateObject('distributorPricing.priceSettingsPage.pickDistributors', {
            value: 'Pick Distributors',
          }),
          path: '/summary/pricing',
        },
        {
          id: 'pricingResults',
          name: translocoService.translateObject('distributorPricing.priceSettingsPage.priceResults', {
            value: 'Price Results',
          }),
          path: '/summary/pricing/pricing-results',
        },
      ]);
    });
  });

  describe('Navigation during pricing request', () => {
    let pricingFacade: DistributorPricingFacade;
    let routerNavigateSubject: Subject<NavigationStart>;
    const startPath = '/start-path';

    beforeEach(() => {
      const stateService = TestBed.inject(StateService);
      stateService.startingBreadcrumb$ = of([{ name: 'name', path: startPath }]);
      routerNavigateSubject = new Subject<NavigationStart>();
      (<any>router).events = routerNavigateSubject.asObservable();

      pricingFacade = TestBed.inject(DistributorPricingFacade);
      pricingFacade.pricingRequestCancelled = jasmine.createSpy('pricingRequestCancelled');
    });

    it('should cancel the current pricing request when the user navigates away and has not yet requested to apply any prices', () => {
      pricingFacade.isApplyingPrices$ = of(false);
      const fixture = TestBed.createComponent(DistributorPricingComponent);
      fixture.detectChanges();

      // act
      fixture.destroy(); // component will be destroyed when navigating away from feature

      // assert
      expect(pricingFacade.pricingRequestCancelled).toHaveBeenCalled();
    });

    it('should NOT cancel the current pricing request when the user navigates away and has selected to apply prices', () => {
      pricingFacade.isApplyingPrices$ = of(true);
      const fixture = TestBed.createComponent(DistributorPricingComponent);
      fixture.detectChanges();

      // act
      fixture.destroy(); // component will be destroyed when navigating away from feature

      // assert
      expect(pricingFacade.pricingRequestCancelled).not.toHaveBeenCalled();
    });

    it('should navigate the user back to the configured start route when a correlation id does not exist at load', () => {
      const pricingFacade = TestBed.inject(DistributorPricingFacade);
      pricingFacade.pricingRequestId$ = of(undefined);

      const stateService = TestBed.inject(StateService);
      stateService.startingBreadcrumb$ = of([{ name: 'start-route-name', path: 'start-path' }]);

      const router = TestBed.inject(Router);
      router.navigate = jasmine.createSpy('navigate');

      const fixture = TestBed.createComponent(DistributorPricingComponent);

      // act
      fixture.detectChanges();

      // assert
      expect(router.navigate).toHaveBeenCalledWith(['start-path']);
    });

    it('should NOT navigate the user back to the configured start route when a correlation id exists at load', () => {
      const pricingFacade = TestBed.inject(DistributorPricingFacade);
      pricingFacade.pricingRequestId$ = of('correlation-id');

      const stateService = TestBed.inject(StateService);
      stateService.startingBreadcrumb$ = of([{ name: 'start-route-name', path: 'start-path' }]);

      const router = TestBed.inject(Router);
      router.navigate = jasmine.createSpy('navigate');

      const fixture = TestBed.createComponent(DistributorPricingComponent);

      // act
      fixture.detectChanges();

      // assert
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should NOT navigate the user back to the configured start route when a start route does not exist', () => {
      const pricingFacade = TestBed.inject(DistributorPricingFacade);
      pricingFacade.pricingRequestId$ = of(undefined);

      const stateService = TestBed.inject(StateService);
      stateService.startingBreadcrumb$ = of(undefined);

      const router = TestBed.inject(Router);
      router.navigate = jasmine.createSpy('navigate');

      const fixture = TestBed.createComponent(DistributorPricingComponent);

      // act
      fixture.detectChanges();

      // assert
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should NOT navigate the user back to the configured start route when the component is not active', () => {
      const pricingFacade = TestBed.inject(DistributorPricingFacade);
      const pricingRequestSubject = new BehaviorSubject('pricingRequest-id');
      pricingFacade.pricingRequestId$ = pricingRequestSubject.asObservable();

      const stateService = TestBed.inject(StateService);
      stateService.startingBreadcrumb$ = of([{ name: 'start-route-name', path: 'start-path' }]);

      const router = TestBed.inject(Router);
      router.navigate = jasmine.createSpy('navigate');

      const fixture = TestBed.createComponent(DistributorPricingComponent);
      fixture.detectChanges();

      // act
      fixture.destroy();
      pricingRequestSubject.next(undefined);

      // assert
      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  it('distributor-pricing-container should not have hasBreadcrumbs class if featureDevBreadcrumbs is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureDevBreadcrumbs$ = of(false);

    const fixture = TestBed.createComponent(DistributorPricingComponent);
    fixture.detectChanges();

    const container = fixture.debugElement.query(By.css('.hasBreadcrumbs'));

    expect(container).toBeNull();
  });

  it('distributor-pricing-container should have hasBreadcrumbs class if featureDevBreadcrumbs is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureDevBreadcrumbs$ = of(true);

    const fixture = TestBed.createComponent(DistributorPricingComponent);
    fixture.detectChanges();

    const container = fixture.debugElement.query(By.css('.hasBreadcrumbs')).nativeElement as HTMLDivElement;

    expect(container).toBeDefined();
  });

  it('mep-breadcrumb should be displayed if featureDevBreadcrumbs is false and breadcrumbList.length > 0', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureDevBreadcrumbs$ = of(false);
    stateService.startingBreadcrumb$ = of([{ name: 'start-route-name', path: 'start-path' }]);

    const fixture = TestBed.createComponent(DistributorPricingComponent);
    fixture.detectChanges();

    const mepBreadcrumb = fixture.debugElement.query(By.directive(MepBreadcrumbComponent));

    expect(mepBreadcrumb).toBeDefined();
  });

  [
    {
      featureDevBreadcrumbs: false,
      startingBreadcrumb: [],
    },
    {
      featureDevBreadcrumbs: true,
      startingBreadcrumb: [{ name: 'start-route-name', path: 'start-path' }],
    },
    {
      featureDevBreadcrumbs: true,
      startingBreadcrumb: [],
    },
  ].forEach((testcase) => {
    it('mep-breadcrumb should NOT be displayed if featureDevBreadcrumbs is false and breadcrumbList.length > 0', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.featureDevBreadcrumbs$ = of(testcase.featureDevBreadcrumbs);
      stateService.startingBreadcrumb$ = of(testcase.startingBreadcrumb);

      const fixture = TestBed.createComponent(DistributorPricingComponent);
      fixture.detectChanges();

      const mepBreadcrumb = fixture.debugElement.query(By.directive(MepBreadcrumbComponent));

      expect(mepBreadcrumb).toBeNull();
    });
  });
});
