import { TestBed } from '@angular/core/testing';
import { of, EMPTY } from 'rxjs';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
} from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { ApplicationSettingsService } from 'libs/shared/application-settings/data-access/src/lib/services/application-settings.service';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from '../menu/menu-definition';
import { MyDistributorsMenuService } from './my-distributors-menu.service';

const config: ApplicationSettingsConfig = <any>{
  applicationSettingsURI: 'https://applicationsettingsTest',
};

describe('MyDistributorsMenuService', () => {
  const menuDefinitionStub = {
    myDistributors() {
      return <any>{ id: 'menuMyDistributors' };
    },
  };

  const applicationSettingsServiceStub = {
    getApplicationSettings() {
      return of({ region: 'UK', industry: DiscriminatorIndustry.Electrical });
    },
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        MyDistributorsMenuService,
        { provide: ApplicationSettingsConfigService, useFactory: () => config },
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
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
            }),
        },
        {
          provide: CustomerFacade,
          useFactory: () => MockService(CustomerFacade, { sku$: EMPTY }),
        },
      ],
    })
  );

  it('should be created', () => {
    const subject = TestBed.inject(MyDistributorsMenuService);
    expect(subject).toBeTruthy();
  });

  [
    {
      region: 'US',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: false,
      expected: false,
    },
    {
      region: 'US',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: true,
      expected: false,
    },
    {
      region: 'US',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
      isTrialUser: false,
      expected: true,
    },
    {
      region: 'US',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: true,
      featureImproveIndustrySelection: true,
      isTrialUser: true,
      expected: false,
    },
    {
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: false,
      expected: false,
    },
    {
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
      isTrialUser: true,
      expected: false,
    },
    {
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: true,
      featureImproveIndustrySelection: true,
      isTrialUser: false,
      expected: false,
    },
    {
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
      isTrialUser: true,
      expected: false,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: false,
      expected: false,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: true,
      expected: false,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: true,
      featureImproveIndustrySelection: true,
      isTrialUser: false,
      expected: true,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
      isTrialUser: true,
      expected: false,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: false,
      expected: false,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: true,
      expected: false,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: true,
      featureImproveIndustrySelection: true,
      isTrialUser: false,
      expected: false,
    },
    {
      region: 'CA',
      industry: DiscriminatorIndustry.Mechanical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
      isTrialUser: true,
      expected: false,
    },
    {
      region: 'UK',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: false,
      expected: false,
    },
    {
      region: 'UK',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: true,
      expected: false,
    },
    {
      region: 'UK',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: true,
      featureImproveIndustrySelection: true,
      isTrialUser: false,
      expected: true,
    },
    {
      region: 'UK',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
      isTrialUser: false,
      expected: false,
    },
    {
      region: 'UK',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
      isTrialUser: true,
      expected: false,
    },
    {
      region: 'CH',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: false,
      expected: false,
    },
    {
      region: 'CH',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: false,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: false,
      isTrialUser: true,
      expected: false,
    },
    {
      region: 'CH',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: true,
      featureImproveIndustrySelection: true,
      isTrialUser: false,
      expected: false,
    },
    {
      region: 'CH',
      industry: DiscriminatorIndustry.Electrical,
      featureDistributorManagement: true,
      featureDistributorManagementUK: false,
      featureImproveIndustrySelection: true,
      isTrialUser: true,
      expected: false,
    },
  ].forEach((testCase) =>
    it(`should ${
      testCase.expected ? 'show' : 'hide'
    } My Suppliers menu item when CX_Distributor_Management feature flag is ${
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

      const companySettingsService = TestBed.inject(ApplicationSettingsService);
      const toReturnData: ApplicationSettings = <any>{
        region: testCase.region,
        industry: testCase.industry,
        selectedIndustries: [testCase.industry],
      };
      spyOn(companySettingsService, 'getApplicationSettings').and.returnValue(of(toReturnData));

      const subject = TestBed.inject(MyDistributorsMenuService);

      const emissions = [];
      subject.distributorManagement$.subscribe((v) => {
        emissions.push(v);
      });

      const myDistMenuExists = emissions[0].length > 0 && emissions[0][0].id === 'menuMyDistributors';
      expect(myDistMenuExists).toEqual(testCase.expected);
    })
  );
});
