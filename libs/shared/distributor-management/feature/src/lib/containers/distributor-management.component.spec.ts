import { Component } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed, waitForAsync } from '@angular/core/testing';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { scopeName } from 'libs/shared/content-search/feature/src/lib/transloco.scope';
import { of } from 'rxjs';
import { Location } from '@angular/common';

import { DistributorManagementComponent } from './distributor-management.component';
import { Breadcrumb } from '@hcworkspace/shared/ui';

@Component({ template: '' })
class StubComponent {}

describe('DistributorManagementComponent', () => {
  let router: Router;
  const routes: Routes = [
    { path: 'takeoff', component: StubComponent },
    { path: 'mydistributors', component: StubComponent },
    { path: 'mydistributors/add', component: StubComponent },
  ];

  const translocoServiceStub: TranslocoService = <any>{
    translateObject() {
      return {};
    },
    injectActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [RouterTestingModule.withRoutes(routes), TranslocoTestingModule, TranslocoLocaleModule.init()],
        declarations: [DistributorManagementComponent, StubComponent],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
        ],
      }).compileComponents();

      router = TestBed.inject(Router);
      router.initialNavigation();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(DistributorManagementComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('breadcrumbs', () => {
    it('should create the default breadcrumbs', () => {
      const fixture = TestBed.createComponent(DistributorManagementComponent);
      const component = fixture.componentInstance;
      const translocoServiceStub = TestBed.inject(TranslocoService);

      const breadcrumbs: Breadcrumb[] = [
        {
          name: translocoServiceStub.translateObject('distributorManagement.myDistributors', {
            value: 'My Distributors',
          }),
          path: '/mydistributors',
        },
      ];

      expect(component.breadcrumbList).toEqual(breadcrumbs);
    });

    it('should add to the breadcrumbs when browsing to the add distributors page', fakeAsync(() => {
      const fixture = TestBed.createComponent(DistributorManagementComponent);
      const component = fixture.componentInstance;
      const translocoServiceStub = TestBed.inject(TranslocoService);

      const breadcrumbs: Breadcrumb[] = [
        {
          name: translocoServiceStub.translateObject('distributorManagement.myDistributors', {
            value: 'My Distributors',
          }),
          path: '/mydistributors',
        },
        {
          name: translocoServiceStub.translateObject('distributorManagement.addDistributor', {
            value: 'Add Distributor',
          }),
          path: '/mydistributors/add',
        },
      ];

      router.navigate(['mydistributors/add']);
      flush();
      fixture.detectChanges();

      expect(component.breadcrumbList).toEqual(breadcrumbs);
    }));

    it('should remove to the "add distributor" breadcrumb when browsing from the add distributors page', fakeAsync(() => {
      const fixture = TestBed.createComponent(DistributorManagementComponent);
      const component = fixture.componentInstance;
      const translocoServiceStub = TestBed.inject(TranslocoService);

      const breadcrumbs: Breadcrumb[] = [
        {
          name: translocoServiceStub.translateObject('distributorManagement.myDistributors', {
            value: 'My Distributors',
          }),
          path: '/mydistributors',
        },
        {
          name: translocoServiceStub.translateObject('distributorManagement.addDistributor', {
            value: 'Add Distributor',
          }),
          path: '/mydistributors/add',
        },
      ];

      router.navigate(['mydistributors/add']);
      flush();
      fixture.detectChanges();

      expect(component.breadcrumbList).toEqual(breadcrumbs);

      router.navigate(['mydistributors']);
      flush();
      fixture.detectChanges();

      const defaultBreadcrumbs: Breadcrumb[] = [
        {
          name: translocoServiceStub.translateObject('distributorManagement.myDistributors', {
            value: 'My Distributors',
          }),
          path: '/mydistributors',
        },
      ];

      expect(component.breadcrumbList).toEqual(defaultBreadcrumbs);
    }));

    it('should not remove the "add distributor" breadcrumb when browsing to a page other than the mydistributors page', fakeAsync(() => {
      const fixture = TestBed.createComponent(DistributorManagementComponent);
      const component = fixture.componentInstance;
      const translocoServiceStub = TestBed.inject(TranslocoService);

      const breadcrumbs: Breadcrumb[] = [
        {
          name: translocoServiceStub.translateObject('distributorManagement.myDistributors', {
            value: 'My Distributors',
          }),
          path: '/mydistributors',
        },
        {
          name: translocoServiceStub.translateObject('distributorManagement.addDistributor', {
            value: 'Add Distributor',
          }),
          path: '/mydistributors/add',
        },
      ];

      router.navigate(['mydistributors/add']);
      flush();
      fixture.detectChanges();

      expect(component.breadcrumbList).toEqual(breadcrumbs);

      router.navigate(['/takeoff']);
      flush();
      fixture.detectChanges();

      expect(component.breadcrumbList).toEqual(breadcrumbs);
    }));
  });
});
