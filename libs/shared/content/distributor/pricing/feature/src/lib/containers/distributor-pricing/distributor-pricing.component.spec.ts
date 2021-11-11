import { TestBed, waitForAsync } from '@angular/core/testing';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { Component } from '@angular/core';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { DistributorPricingComponent } from './distributor-pricing.component';
import { NavigationBreadcrumbsComponent } from '@hcworkspace/shared/ui';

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
          ],
        },
      ];

      TestBed.configureTestingModule({
        imports: [RouterTestingModule.withRoutes(routes), TranslocoTestingModule, TranslocoLocaleModule.init()],
        declarations: [DistributorPricingComponent, StubComponent, MockComponent(NavigationBreadcrumbsComponent)],
        providers: [
          {
            provide: NavigationFacade,
            useFactory: () =>
              MockService(NavigationFacade, {
                title$: of('estimate-name'),
              }),
          },
        ],
      }).compileComponents();

      router = TestBed.inject(Router);
    })
  );

  beforeEach(() => {});

  it('should create', () => {
    const fixture = TestBed.createComponent(DistributorPricingComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('BreadCrumbs', () => {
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
          name: translocoService.translateObject('distributorPricing.priceSettings.summary', {
            value: 'Summary',
          }),
          path: '/summary',
        },
        {
          name: translocoService.translateObject('distributorPricing.priceSettings.priceSettings', {
            value: 'Price Settings',
          }),
          path: '/summary/pricing',
        },
      ]);
    });
  });
});
