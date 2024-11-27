import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import {
  ComponentSearchConfigFactory,
  TopazComponentSearchConfig,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TrimbleLibrarySearchAdapter } from '@hcworkspace/shared/estimating/content-provider/trimble-library/data-access';
import {
  TrimbleLibrarySearchConfig,
  TrimbleLibrarySearchConfigFactory,
} from '@hcworkspace/shared/estimating/content-provider/trimble-library/feature';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AssembliesSearchConfigFactory } from './assemblies-search-config.factory';

describe('AssembliesSearchConfigFactory', () => {
  let featureFlagsApi;
  let applicationSettingsApi: ApplicationSettingsApi;
  const trimbleLibrarySearchConfig = {
    providerKey: 'TopazComponent',
    searchAdapter: {} as TrimbleLibrarySearchAdapter,
  } as TrimbleLibrarySearchConfig;
  const topazSearchConfig = {
    providerKey: 'TopazComponent',
    searchAdapter: {} as DiscoverySearchAdapter,
  } as TopazComponentSearchConfig;
  let topazComponentSearchConfigFactory: ComponentSearchConfigFactory;
  let trimbleLibraryComponentSearchConfigFactory: TrimbleLibrarySearchConfigFactory;

  beforeEach(() => {
    featureFlagsApi = {
      isUkLicenseFlag$: EMPTY,
    };
    topazComponentSearchConfigFactory = MockService(ComponentSearchConfigFactory);
    trimbleLibraryComponentSearchConfigFactory = MockService(TrimbleLibrarySearchConfigFactory);
    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: signal('US' as Region),
    });
    TestBed.configureTestingModule({
      providers: [
        AssembliesSearchConfigFactory,
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
        { provide: ComponentSearchConfigFactory, useValue: topazComponentSearchConfigFactory },
        { provide: TrimbleLibrarySearchConfigFactory, useValue: trimbleLibraryComponentSearchConfigFactory },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesSearchConfigFactory);
    expect(subject).toBeTruthy();
  });

  it('should provide Trimble Library search configuration for UK when UK license is used', (done) => {
    featureFlagsApi.isUkLicenseFlag$ = of(true);
    spyOn(applicationSettingsApi, 'region').and.returnValue('UK' as Region);
    spyOn(trimbleLibraryComponentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.UK, LaborUnits.TrimbleLabor, 'UK')
      .and.returnValue(of(trimbleLibrarySearchConfig));
    const subject = TestBed.inject(AssembliesSearchConfigFactory);

    let config;
    subject.getSearchConfigs().subscribe((result) => {
      config = result;
      done();
    });

    expect(config).toEqual([trimbleLibrarySearchConfig]);
    expect(trimbleLibraryComponentSearchConfigFactory.getSearchConfig).toHaveBeenCalledWith(
      TopazComponentProvider.UK,
      LaborUnits.TrimbleLabor,
      'UK'
    );
  });

  it('should provide Trimble Library search configuration for NA when UK license is not used', (done) => {
    featureFlagsApi.isUkLicenseFlag$ = of(false);
    spyOn(applicationSettingsApi, 'region').and.returnValue('US' as Region);
    spyOn(trimbleLibraryComponentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.NA, LaborUnits.TrimbleLabor, 'US')
      .and.returnValue(of(trimbleLibrarySearchConfig));
    const subject = TestBed.inject(AssembliesSearchConfigFactory);

    let config;
    subject.getSearchConfigs().subscribe((result) => {
      config = result;
      done();
    });

    expect(config).toEqual([trimbleLibrarySearchConfig]);
    expect(trimbleLibraryComponentSearchConfigFactory.getSearchConfig).toHaveBeenCalledWith(
      TopazComponentProvider.NA,
      LaborUnits.TrimbleLabor,
      'US'
    );
  });
});
