import { TestBed, waitForAsync } from '@angular/core/testing';
import { NavigationStart, Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DistributorPricingComponent } from './distributor-pricing.component';
import { NavigationBreadcrumbsComponent } from '@hcworkspace/shared/ui';
import { StateService } from '../../application-services/state.service';
import { EMPTY, of, Subject } from 'rxjs';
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
      });

      const mockPricingFacade = MockService(DistributorPricingFacade, {
        isApplyingPrices$: EMPTY,
      });

      TestBed.configureTestingModule({
        imports: [RouterTestingModule.withRoutes(routes), TranslocoTestingModule, TranslocoLocaleModule.init()],
        declarations: [DistributorPricingComponent, StubComponent, MockComponent(NavigationBreadcrumbsComponent)],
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

      const breadcrumbComponent = fixture.debugElement.query(By.directive(NavigationBreadcrumbsComponent));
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
        .query(By.directive(NavigationBreadcrumbsComponent))
        .injector.get(NavigationBreadcrumbsComponent);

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
        .query(By.directive(NavigationBreadcrumbsComponent))
        .injector.get(NavigationBreadcrumbsComponent);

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
          name: translocoService.translateObject('distributorPricing.priceSettingsPage.pickDistributors', {
            value: 'Pick Distributors',
          }),
          path: '/summary/pricing',
        },
        {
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
    const startPath = '/start-path'

    beforeEach(() => {
      const stateService = TestBed.inject(StateService);
      stateService.startingBreadcrumb$ = of([{ name: 'name', path: startPath }]);
      routerNavigateSubject = new Subject<NavigationStart>();
      (<any>router).events = routerNavigateSubject.asObservable();

      pricingFacade = TestBed.inject(DistributorPricingFacade);
      pricingFacade.pricingRequestCancelled = jasmine.createSpy('pricingRequestCancelled');
    });

    it('should cancel the current pricing request when the user navigates away from the pricing flow completely', () => {
      pricingFacade.isApplyingPrices$ = of(false);
      const fixture = TestBed.createComponent(DistributorPricingComponent);
      fixture.detectChanges();

      // act
      fixture.destroy(); // component unloaded on navigating out of feature

      // assert
      expect(pricingFacade.pricingRequestCancelled).toHaveBeenCalled();
    });

    it('should cancel the current pricing request when the user navigates to a starting path and has not yet requested to apply any prices', () => {
      pricingFacade.isApplyingPrices$ = of(false);
      const fixture = TestBed.createComponent(DistributorPricingComponent);
      fixture.detectChanges();

      // act
      routerNavigateSubject.next(new NavigationStart(1, startPath));

      // assert
      expect(pricingFacade.pricingRequestCancelled).toHaveBeenCalled();
    });

    it('should NOT cancel the current pricing request when the user navigates and we are in the proccess of applying prices', () => {
      pricingFacade.isApplyingPrices$ = of(true);
      const fixture = TestBed.createComponent(DistributorPricingComponent);
      fixture.detectChanges();

      // act
      routerNavigateSubject.next(new NavigationStart(1, startPath));

      // assert
      expect(pricingFacade.pricingRequestCancelled).not.toHaveBeenCalled();
    });

    it('should NOT cancel the current pricing request when the user navigates to an internal feature path and we are in the proccess of applying prices', () => {
      pricingFacade.isApplyingPrices$ = of(true);
      const fixture = TestBed.createComponent(DistributorPricingComponent);
      fixture.detectChanges();

      // act
      routerNavigateSubject.next(new NavigationStart(1, '/pricing-feature-path'));

      // assert
      expect(pricingFacade.pricingRequestCancelled).not.toHaveBeenCalled();
    });
  });
});
