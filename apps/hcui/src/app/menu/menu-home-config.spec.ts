import { TestBed, inject } from '@angular/core/testing';
import { of } from 'rxjs';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  CompanySettingsService,
} from '@hcworkspace/application-settings';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from './menu-definition';
import { MenuHomeConfig } from './menu-home-config';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { LogsFacade } from '@hcworkspace/logger';
import { CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

const config: ApplicationSettingsConfig = <any>{
  applicationSettingsURI: 'https://applicationsettingsTest',
};

describe('MenuHomeConfig', () => {
  const menuDefinitionStub = {
    projects() {
      return <any>{ id: 'menuProjects' };
    },
    estimates() {
      return <any>{ id: 'menuEstimates' };
    },
    contacts() {
      return <any>{ id: 'menuContacts' };
    },
    myContent() {
      return <any>{ id: 'menuMycontent' };
    },
    myDistributors() {
      return <any>{ id: 'menuMyDistributors' };
    },
  };

  const companySettingsServiceStub = {
    getCompanySettings() {
      return of({ region: 'UK', industry: DiscriminatorIndustry.Electrical });
    },
  };

  let logsFacade: LogsFacade = <any>{
    saveLog() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        MenuHomeConfig,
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
        { provide: LogsFacade, useFactory: () => logsFacade },
      ],
    });
  });

  it('should create', inject([MenuHomeConfig, CompanySettingsService], (service: MenuHomeConfig) => {
    expect(service).toBeTruthy();
  }));

  it('should call unsubscribe when ngOnDestroy is called', () => {
    const subject = TestBed.inject(MenuHomeConfig);

    const unsubscribeSpy = spyOn(subject.unsubscribe$, 'next');

    subject.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should get the home menu with projects', () => {
    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(1);
    expect(emissions[0].menuTop[0].id).toEqual('menuProjects');
    expect(emissions[0].menuBottom.length).toEqual(2);
    expect(emissions[0].menuBottom[0].id).toEqual('menuMycontent');
    expect(emissions[0].menuBottom[1].id).toEqual('menuContacts');
  });

  it('should get the bottom menu with distributor management when featureDistributorManagement is true', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDistributorManagement$ = of(true);

    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuBottom.length).toEqual(3);
    expect(emissions[0].menuBottom[0].id).toEqual('menuMycontent');
    expect(emissions[0].menuBottom[1].id).toEqual('menuMyDistributors');
    expect(emissions[0].menuBottom[2].id).toEqual('menuContacts');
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

      const subject = TestBed.inject(MenuHomeConfig);

      const emissions = [];
      subject.menuOptions$.subscribe((v) => {
        emissions.push(v);
      });

      const myDistMenuExists = emissions[0].menuBottom.find((item) => item.id === 'menuMyDistributors') != undefined;
      expect(myDistMenuExists).toEqual(testCase.expected);
    })
  );
});
