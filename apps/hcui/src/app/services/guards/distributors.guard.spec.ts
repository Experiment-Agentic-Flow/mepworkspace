import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  ApplicationSettingsService,
} from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { take } from 'rxjs/operators';

import { DistributorsGuard } from './distributors.guard';

describe('DistributorsGuard', () => {
  let distributorGuard: DistributorsGuard;

  class RouterStub {
    parseUrl(): Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const config: ApplicationSettingsConfig = <any>{
    applicationSettingsURI: 'https://applicationsettingsTest',
  };

  const applicationSettingsServiceStub = {
    getApplicationSettings() {
      return of({ region: 'UK', industry: DiscriminatorIndustry.Electrical });
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DistributorsGuard,
        { provide: Router, useClass: RouterStub },
        { provide: ApplicationSettingsConfigService, useFactory: () => config },
        {
          provide: ApplicationSettingsService,
          useFactory: () => MockService(ApplicationSettingsService, <any>applicationSettingsServiceStub),
        },
        {
          provide: LicenseFacade,
          useFactory: () =>
            MockService(LicenseFacade, {
              featureDistributorManagement$: of(false),
              featureDistributorManagementUK$: of(false),
              featureImproveIndustrySelection$: of(false),
            }),
        },
        {
          provide: CustomerFacade,
          useFactory: () => MockService(CustomerFacade, { sku$: EMPTY }),
        },
      ],
    });
    distributorGuard = TestBed.inject(DistributorsGuard);
  });

  it('should be created', () => {
    expect(distributorGuard).toBeTruthy();
  });

  it('should build a tree', async () => {
    const tree = await distributorGuard.buildTree('url').pipe(take(1)).toPromise();
    expect(tree).toBeTruthy();
  });

  [
    {
      region: 'US',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: false,
    },
    {
      region: 'US',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: true,
    },
    {
      region: 'US',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: true,
      featureImproveIndustrySelection: true,
      isTrialUser: true,
    },
    {
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: false,
    },
    {
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
      isTrialUser: true,
    },
    {
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: true,
      featureImproveIndustrySelection: true,
      isTrialUser: false,
    },
    {
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
      isTrialUser: true,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: false,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: true,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
      isTrialUser: true,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: false,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: true,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: true,
      featureImproveIndustrySelection: true,
      isTrialUser: false,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
      isTrialUser: true,
    },
    {
      region: 'UK',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: false,
    },
    {
      region: 'UK',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: true,
    },
    {
      region: 'UK',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
      isTrialUser: false,
    },
    {
      region: 'UK',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
      isTrialUser: true,
    },
    {
      region: 'CH',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: false,
    },
    {
      region: 'CH',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: true,
    },
    {
      region: 'CH',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: true,
      featureImproveIndustrySelection: true,
      isTrialUser: false,
    },
    {
      region: 'CH',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
      isTrialUser: true,
    },
  ].forEach((testCase) => {
    describe('canActivate', () => {
      it(`should NOT activate the route when CX_Distributor_Management feature flag is ${
        testCase.featureDistributorManagement ? 'enabled' : 'not enabled'
      }, CX_Distributor_Management_UK feature flag is ${
        testCase.featureDistributorManagementUK ? 'enabled' : 'not enabled'
      } and ${testCase.isTrialUser ? 'is a trial customer' : 'is not a trial customer'} for ${testCase.region} ${
        testCase.industry
      }`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        const customerFacade = TestBed.inject(CustomerFacade);
        licenseFacade.featureDistributorManagement$ = of(testCase.featureDistributorManagement);
        licenseFacade.featureDistributorManagementUK$ = of(testCase.featureDistributorManagementUK);
        licenseFacade.featureImproveIndustrySelection$ = of(testCase.featureImproveIndustrySelection);
        customerFacade.sku$ = testCase.isTrialUser ? of('SOF-TRUEST-TRIAL') : of('SUB-TRUEST-12M');

        const next: ActivatedRouteSnapshot = <any>{
          data: {
            distributorGuard: { redirectTo: '', useDefaultRedirect: true },
          },
        };

        const companySettingsService = TestBed.inject(ApplicationSettingsService);
        const toReturnData: ApplicationSettings = <any>{
          region: testCase.region,
          industry: testCase.industry,
          selectedIndustries: [testCase.industry],
        };
        spyOn(companySettingsService, 'getApplicationSettings').and.returnValue(of(toReturnData));

        const expected$ = hot('a|', { a: 'redirect' });
        spyOn(distributorGuard, 'buildTree').and.callFake(() => expected$);
        expect(distributorGuard.canActivate(next)).toBeObservable(expected$);
      });
    }),
      describe('canActivateChild', () => {
        it(`should NOT activate the route when CX_Distributor_Management feature flag is ${
          testCase.featureDistributorManagement ? 'enabled' : 'not enabled'
        }, CX_Distributor_Management_UK feature flag is ${
          testCase.featureDistributorManagementUK ? 'enabled' : 'not enabled'
        } and ${testCase.isTrialUser ? 'is a trial customer' : 'is not a trial customer'} for ${testCase.region} ${
          testCase.industry
        }`, () => {
          const licenseFacade = TestBed.inject(LicenseFacade);
          const customerFacade = TestBed.inject(CustomerFacade);
          licenseFacade.featureDistributorManagement$ = of(testCase.featureDistributorManagement);
          licenseFacade.featureDistributorManagementUK$ = of(testCase.featureDistributorManagementUK);
          licenseFacade.featureImproveIndustrySelection$ = of(testCase.featureImproveIndustrySelection);
          customerFacade.sku$ = testCase.isTrialUser ? of('SOF-TRUEST-TRIAL') : of('SUB-TRUEST-12M');

          const next: ActivatedRouteSnapshot = <any>{
            data: {
              distributorGuard: { redirectTo: '', useDefaultRedirect: true },
            },
          };

          const companySettingsService = TestBed.inject(ApplicationSettingsService);
          const toReturnData: ApplicationSettings = <any>{
            region: testCase.region,
            industry: testCase.industry,
            selectedIndustries: [testCase.industry],
          };
          spyOn(companySettingsService, 'getApplicationSettings').and.returnValue(of(toReturnData));

          const expected$ = hot('a|', { a: 'redirect' });
          spyOn(distributorGuard, 'buildTree').and.callFake(() => expected$);
          expect(distributorGuard.canActivateChild(next)).toBeObservable(expected$);
        });
      });
  });

  [
    {
      region: 'US',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: true,
      featureImproveIndustrySelection: true,
    },
    {
      region: 'UK',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: true,
      featureImproveIndustrySelection: true,
    },
    {
      region: 'UK',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: true,
      featureImproveIndustrySelection: true,
    },
  ].forEach((testCase) => {
    describe('canActivate', () => {
      it(`should activate the route when CX_Distributor_Management feature flag is ${
        testCase.featureDistributorManagement ? 'enabled' : 'not enabled'
      }, CX_Distributor_Management_UK feature flag is ${
        testCase.featureDistributorManagementUK ? 'enabled' : 'not enabled'
      } and is not a trial customer for ${testCase.region} ${testCase.industry}`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        const customerFacade = TestBed.inject(CustomerFacade);
        licenseFacade.featureDistributorManagement$ = of(testCase.featureDistributorManagement);
        licenseFacade.featureDistributorManagementUK$ = of(testCase.featureDistributorManagementUK);
        licenseFacade.featureImproveIndustrySelection$ = of(testCase.featureImproveIndustrySelection);
        customerFacade.sku$ = of('SUB-TRUEST-12M');

        const next: ActivatedRouteSnapshot = <any>{
          data: {
            distributorGuard: { redirectTo: '', useDefaultRedirect: true },
          },
        };

        const companySettingsService = TestBed.inject(ApplicationSettingsService);
        const toReturnData: ApplicationSettings = <any>{
          region: testCase.region,
          industry: testCase.industry,
          selectedIndustries: [testCase.industry],
        };
        spyOn(companySettingsService, 'getApplicationSettings').and.returnValue(of(toReturnData));

        const emits = [];
        const subject = TestBed.inject(DistributorsGuard);
        subject.canActivateChild(next).subscribe((e) => emits.push(e));

        expect(emits[0]).toEqual(true);
      });
    }),
      describe('canActivateChild', () => {
        it(`should activate the route when CX_Distributor_Management feature flag is ${
          testCase.featureDistributorManagement ? 'enabled' : 'not enabled'
        }, CX_Distributor_Management_UK feature flag is ${
          testCase.featureDistributorManagementUK ? 'enabled' : 'not enabled'
        } and is not a trial customer for ${testCase.region} ${testCase.industry}`, () => {
          const licenseFacade = TestBed.inject(LicenseFacade);
          const customerFacade = TestBed.inject(CustomerFacade);
          licenseFacade.featureDistributorManagement$ = of(testCase.featureDistributorManagement);
          licenseFacade.featureDistributorManagementUK$ = of(testCase.featureDistributorManagementUK);
          licenseFacade.featureImproveIndustrySelection$ = of(testCase.featureImproveIndustrySelection);
          customerFacade.sku$ = of('SUB-TRUEST-12M');

          const next: ActivatedRouteSnapshot = <any>{
            data: {
              distributorGuard: { redirectTo: '', useDefaultRedirect: true },
            },
          };

          const companySettingsService = TestBed.inject(ApplicationSettingsService);
          const toReturnData: ApplicationSettings = <any>{
            region: testCase.region,
            industry: testCase.industry,
            selectedIndustries: [testCase.industry],
          };
          spyOn(companySettingsService, 'getApplicationSettings').and.returnValue(of(toReturnData));

          const emits = [];
          const subject = TestBed.inject(DistributorsGuard);
          subject.canActivateChild(next).subscribe((e) => emits.push(e));

          expect(emits[0]).toEqual(true);
        });
      });
  });

  [
    { redirect: '', useDefaultRedirect: true, expected: 'projects' },
    { redirect: '', useDefaultRedirect: false, expected: 'projects' },
    { redirect: 'route', useDefaultRedirect: true, expected: 'projects' },
    { redirect: 'route', useDefaultRedirect: false, expected: 'route' },
    { redirect: 'route', useDefaultRedirect: false, expected: 'route' },
  ].forEach((testCase) => {
    it(`should redirect to /${
      testCase.expected
    } if all distributor management feature flags are false, redirect path is ${
      testCase.redirect || 'empty string'
    }, use default redirect option is ${testCase.useDefaultRedirect}`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const customerFacade = TestBed.inject(CustomerFacade);
      licenseFacade.featureDistributorManagement$ = of(false);
      licenseFacade.featureDistributorManagementUK$ = of(false);
      licenseFacade.featureImproveIndustrySelection$ = of(false);
      customerFacade.sku$ = of('SUB-TRUEST-12M');

      const next: ActivatedRouteSnapshot = <any>{
        data: {
          distributorGuard: { redirectTo: testCase.redirect, useDefaultRedirect: testCase.useDefaultRedirect },
        },
      };

      const companySettingsService = TestBed.inject(ApplicationSettingsService);
      const toReturnData: ApplicationSettings = <any>{
        region: 'UK',
        industry: DiscriminatorIndustry.Electrical,
        selectedIndustries: [DiscriminatorIndustry.Electrical],
      };
      spyOn(companySettingsService, 'getApplicationSettings').and.returnValue(of(toReturnData));

      const treeSpy = spyOn(distributorGuard, 'buildTree').and.callThrough();

      distributorGuard.activateRoute(next).subscribe();

      expect(treeSpy).toHaveBeenCalledWith(testCase.expected);
    });
  });

  [
    { nextData: { data: undefined }, expected: 'projects' },
    { nextData: { data: { distributorGuard: undefined } }, expected: 'projects' },
    {
      nextData: { data: { distributorGuard: { useDefaultRedirect: undefined } } },
      expected: 'projects',
    },
    { nextData: { data: { distributorGuard: { redirectTo: undefined } } }, expected: 'projects' },
  ].forEach((testCase) => {
    it(`should redirect to /${testCase.expected} if all distributor management feature flags are false and the next data is missing`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const customerFacade = TestBed.inject(CustomerFacade);
      licenseFacade.featureDistributorManagement$ = of(false);
      licenseFacade.featureDistributorManagementUK$ = of(false);
      licenseFacade.featureImproveIndustrySelection$ = of(false);
      customerFacade.sku$ = of('SUB-TRUEST-12M');

      const companySettingsService = TestBed.inject(ApplicationSettingsService);
      const toReturnData: ApplicationSettings = <any>{
        region: 'UK',
        industry: DiscriminatorIndustry.Electrical,
        selectedIndustries: [DiscriminatorIndustry.Electrical],
      };
      spyOn(companySettingsService, 'getApplicationSettings').and.returnValue(of(toReturnData));

      const treeSpy = spyOn(distributorGuard, 'buildTree').and.callThrough();

      distributorGuard.activateRoute(<any>testCase.nextData).subscribe();

      expect(treeSpy).toHaveBeenCalledWith(testCase.expected);
    });
  });
});
