import { Component } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, RouterModule, Routes } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent } from 'ng-mocks';

import { DistributorsGridComponent } from '../components/distributors-grid/distributors-grid.component';
import { DistributorManagementComponent } from './distributor-management.component';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
@Component({
  template: '',
  standalone: false
})
class StubComponent {}

describe('DistributorManagementComponent', () => {
  let router: Router;
  beforeEach(
    waitForAsync(() => {
      const routes: Routes = [
        {
          path: '',
          component: DistributorManagementComponent,
          children: [
            { path: 'mydistributors', component: StubComponent },
            { path: 'mydistributors/add', component: StubComponent },
            { path: 'mydistributors/recommendSupplier', component: StubComponent },
          ],
        },
      ];

      TestBed.configureTestingModule({
        imports: [RouterModule.forRoot(routes),
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            }
          }),
          TranslocoLocaleModule
        ],
        declarations: [
          DistributorManagementComponent,
          StubComponent,
          MockComponent(MepBreadcrumbComponent),
          MockComponent(DistributorsGridComponent),
        ],
      }).compileComponents();

      router = TestBed.inject(Router);
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(DistributorManagementComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Breadcrumbs', () => {
    it('should show single base breadcrumb on the My Distributors page', async () => {
      const translocoService = TestBed.inject(TranslocoService);
      const fixture = TestBed.createComponent(DistributorManagementComponent);
      fixture.detectChanges();

      await fixture.ngZone.run(() => router.navigate(['mydistributors']));
      fixture.detectChanges();

      const breadcrumbComponent = fixture.debugElement
        .query(By.directive(MepBreadcrumbComponent))
        .injector.get(MepBreadcrumbComponent);
      expect(breadcrumbComponent.breadcrumbList).toEqual([
        {
          name: translocoService.translateObject('distributorManagement.myDistributors', {
            value: 'My Distributors',
          }),
          path: '/mydistributors',
        },
      ]);
    });

    it('should show breadcrumb if on the Add Distributor page', async () => {
      const translocoService = TestBed.inject(TranslocoService);
      const fixture = TestBed.createComponent(DistributorManagementComponent);
      fixture.detectChanges();

      await fixture.ngZone.run(() => router.navigate(['mydistributors/add']));
      fixture.detectChanges();

      const breadcrumbComponent = fixture.debugElement
        .query(By.directive(MepBreadcrumbComponent))
        .injector.get(MepBreadcrumbComponent);
      expect(breadcrumbComponent.breadcrumbList).toEqual([
        {
          name: translocoService.translateObject('distributorManagement.myDistributors', {
            value: 'My Distributors',
          }),
          path: '/mydistributors',
        },
        {
          name: translocoService.translateObject('distributorManagement.addDistributor', {
            value: 'Add Distributor',
          }),
          path: '/mydistributors/add',
        },
      ]);
    });

    it('should show breadcrumb if on the Recommend Supplier page', async () => {
      const translocoService = TestBed.inject(TranslocoService);
      const fixture = TestBed.createComponent(DistributorManagementComponent);
      fixture.detectChanges();

      await fixture.ngZone.run(() => router.navigate(['mydistributors/recommendSupplier']));
      fixture.detectChanges();

      const breadcrumbComponent = fixture.debugElement
        .query(By.directive(MepBreadcrumbComponent))
        .injector.get(MepBreadcrumbComponent);
      expect(breadcrumbComponent.breadcrumbList).toEqual([
        {
          name: translocoService.translateObject('distributorManagement.myDistributors', {
            value: 'My Distributors',
          }),
          path: '/mydistributors',
        },
        {
          name: translocoService.translateObject('distributorManagement.addDistributor', {
            value: 'Add Distributor',
          }),
          path: '/mydistributors/add',
        },
        {
          name: translocoService.translateObject('distributorManagement.addDistributors.recommendSupplier', {
            value: 'Recommend Supplier',
          }),
        },
      ]);
    });

    it('should stop the stream if the component is destroyed (no further updates)', async () => {
      const fixture = TestBed.createComponent(DistributorManagementComponent);
      fixture.detectChanges();

      let breadcrumbList = [];
      fixture.componentInstance.breadcrumbList$.subscribe((result) => (breadcrumbList = result));
      await fixture.ngZone.run(() => router.navigate(['mydistributors']));
      fixture.destroy();
      await fixture.ngZone.run(() => router.navigate(['mydistributors/add']));
      // After destroy the subscription should not update; initial root breadcrumbs length is 1
      expect(breadcrumbList.length).toEqual(1);
    });
  });
});
