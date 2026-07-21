import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { SxSearchConfigFactory } from '@hcworkspace/sxui/search/feature';
import { SxSearchConfigFactoryAdapter } from './adapters/sxui-search-config.adapter';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('SxuiSearchConfigFactory ', () => {
  beforeEach(() => {
    const componentSearchConfigFactory = MockService(SxSearchConfigFactoryAdapter);
    const featureFlagsApi = MockService(FeatureFlagsApi, {
      isUkLicenseFlag$: new BehaviorSubject(false),
    });

    TestBed.configureTestingModule({
      providers: [
        SxSearchConfigFactory,
        { provide: SxSearchConfigFactoryAdapter, useFactory: () => componentSearchConfigFactory },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
      ],
    });
  });

  it('should provide Topaz UK Electrical configuration when the license is UK, the UK Discovery flag is enabled and the estimate industry is Electrical', () => {
    const componentConfig = { provider: 'TopazComponent' } as any;
    const expectedConfigs = [componentConfig];
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);

    featureFlagsApi.isUkLicenseFlag$ = new BehaviorSubject(true);

    const componentSearchConfigFactory = TestBed.inject(SxSearchConfigFactoryAdapter);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.ElectricalUK)
      .and.returnValue(of(componentConfig));

    const subject = TestBed.inject(SxSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs).toEqual(expectedConfigs);
  });

  it('should provide Topaz UK Mechanical configuration when the license is UK, the UK Discovery flag is enabled and the estimate industry is Mechanical', () => {
    const componentConfig = { provider: 'TopazComponent' } as any;
    const expectedConfigs = [componentConfig];

    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    featureFlagsApi.isUkLicenseFlag$ = new BehaviorSubject(true);

    const componentSearchConfigFactory = TestBed.inject(SxSearchConfigFactoryAdapter);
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

    const componentSearchConfigFactory = TestBed.inject(SxSearchConfigFactoryAdapter);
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

    const componentSearchConfigFactory = TestBed.inject(SxSearchConfigFactoryAdapter);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.MechanicalNA)
      .and.returnValue(of(componentConfig));

    const subject = TestBed.inject(SxSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs).toEqual(expectedConfigs);
  });
});
