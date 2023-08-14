import { TestBed } from '@angular/core/testing';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { SxSearchConfigFactory } from '@hcworkspace/sxui/search/feature';
import {ApplicationSettings} from "@hcworkspace/shared/application-settings/model";

describe('SxuiSearchConfigFactory ', () => {
  beforeEach(() => {
    const componentSearchConfigFactory = MockService(ComponentSearchConfigFactory);
    const licenseFacade = MockService(LicenseFacade, {
      isUkLicenseFlag$: new BehaviorSubject(false),
      featureTopazDiscoveryUK$: new BehaviorSubject(false),
      featureDevTopazDiscoveryNAMech$: new BehaviorSubject(false),
    });
    const appSettingsFacadeStub = <ApplicationSettingsFacade>{
      applicationSettings$: of(<CompanySettings>{
        industry: 'Electrical',
      }),
    };

    TestBed.configureTestingModule({
      providers: [
        SxSearchConfigFactory,
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: ComponentSearchConfigFactory, useFactory: () => componentSearchConfigFactory },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
      ],
    });
  });

  it('should provide Topaz UK Electrical configuration when the license is UK, the UK Discovery flag is enabled and the estimate industry is Electrical', () => {
    const componentConfig = { provider: 'TopazComponent' } as any;
    const expectedConfigs = [componentConfig];
    const licenseFacade = TestBed.inject(LicenseFacade);

    licenseFacade.featureTopazDiscoveryUK$ = new BehaviorSubject(true);
    licenseFacade.isUkLicenseFlag$ = new BehaviorSubject(true);

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.ElectricalUK)
      .and.returnValue(of(componentConfig));

    const subject = TestBed.inject(SxSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    //expect(actualConfigs.length).toEqual(2);
    expect(actualConfigs).toEqual(expectedConfigs);
  });

  it('should provide Topaz UK Mechanical configuration when the license is UK, the UK Discovery flag is enabled and the estimate industry is Mechanical', () => {
    const componentConfig = { provider: 'TopazComponent' } as any;
    const expectedConfigs = [componentConfig];

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureTopazDiscoveryUK$ = new BehaviorSubject(true);
    licenseFacade.isUkLicenseFlag$ = new BehaviorSubject(true);

    const applicationFacade = TestBed.inject(ApplicationSettingsFacade);
    applicationFacade.applicationSettings$ = of(<ApplicationSettings>{
      industry: 'Mechanical'
    })

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.MechanicalUK)
      .and.returnValue(of(componentConfig));

    const subject = TestBed.inject(SxSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs).toEqual(expectedConfigs);
  });

  it('should provide Topaz NA Electrical configuration when the license is NA and the estimate industry is Electrical', () => {
    const componentConfig = { provider: 'TopazComponent' } as any;
    const expectedConfigs = [componentConfig];

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.ElectricalNA)
      .and.returnValue(of(componentConfig));

    const subject = TestBed.inject(SxSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs).toEqual(expectedConfigs);
  });

  it('should provide Topaz NA Mechanical configuration when the license is NA and the estimate industry is Mechanical', () => {
    const componentConfig = { provider: 'TopazComponent' } as any;
    const expectedConfigs = [componentConfig];

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevTopazDiscoveryNAMech$ = new BehaviorSubject(true);

    const applicationFacade = TestBed.inject(ApplicationSettingsFacade);
    applicationFacade.applicationSettings$ = of(<ApplicationSettings>{
      industry: 'Mechanical'
    })

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.MechanicalNA)
      .and.returnValue(of(componentConfig));

    const subject = TestBed.inject(SxSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs).toEqual(expectedConfigs);
  });
});
