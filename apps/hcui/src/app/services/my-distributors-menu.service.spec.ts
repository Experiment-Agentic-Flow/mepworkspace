import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  CompanySettingsService,
} from '@hcworkspace/application-settings';
import { CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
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

  const companySettingsServiceStub = {
    getCompanySettings() {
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
          provide: CompanySettingsService,
          useFactory: () => MockService(CompanySettingsService, <any>companySettingsServiceStub),
        },
        {
          provide: LicenseFacade,
          useFactory: () => MockService(LicenseFacade, { featureDistributorManagement$: of(false) }),
        },
      ],
    })
  );

  it('should be created', () => {
    const subject = TestBed.inject(MyDistributorsMenuService);
    expect(subject).toBeTruthy();
  });

  it('should call unsubscribe when ngOnDestroy is called', () => {
    const subject = TestBed.inject(MyDistributorsMenuService);

    const unsubscribeSpy = spyOn(subject.unsubscribe$, 'next');

    subject.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  [
    { region: 'US', industry: DiscriminatorIndustry.Electrical, featureDistributorManagement: false, expected: false },
    { region: 'US', industry: DiscriminatorIndustry.Electrical, featureDistributorManagement: true, expected: true },
    { region: 'US', industry: DiscriminatorIndustry.Mechanical, featureDistributorManagement: false, expected: false },
    { region: 'US', industry: DiscriminatorIndustry.Mechanical, featureDistributorManagement: true, expected: false },
    { region: 'CA', industry: DiscriminatorIndustry.Electrical, featureDistributorManagement: false, expected: false },
    { region: 'CA', industry: DiscriminatorIndustry.Electrical, featureDistributorManagement: true, expected: true },
    { region: 'CA', industry: DiscriminatorIndustry.Mechanical, featureDistributorManagement: false, expected: false },
    { region: 'CA', industry: DiscriminatorIndustry.Mechanical, featureDistributorManagement: true, expected: false },
    { region: 'UK', industry: DiscriminatorIndustry.Electrical, featureDistributorManagement: false, expected: false },
    { region: 'UK', industry: DiscriminatorIndustry.Electrical, featureDistributorManagement: true, expected: true },
    { region: 'CH', industry: DiscriminatorIndustry.Electrical, featureDistributorManagement: false, expected: false },
    { region: 'CH', industry: DiscriminatorIndustry.Electrical, featureDistributorManagement: true, expected: false },
  ].forEach((testCase) =>
    it(`should ${
      testCase.expected ? 'show' : 'hide'
    } My Suppliers menu item when CX_Distributor_Management feature flag is ${
      testCase.featureDistributorManagement ? 'enabled' : 'not enabled'
    } for ${testCase.region} ${testCase.industry}`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDistributorManagement$ = of(testCase.featureDistributorManagement);

      const companySettingsService = TestBed.inject(CompanySettingsService);
      const toReturnData: CompanySettings = <any>{ region: testCase.region, industry: testCase.industry };
      spyOn(companySettingsService, 'getCompanySettings').and.returnValue(of(toReturnData));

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
