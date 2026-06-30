import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ComponentSearchConfigFactory, TopazComponentSearchConfig } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TrimbleContentExplorerSearchConfigFactory } from './trimble-content-explorer-search-config.factory';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';


describe('TrimbleContentExplorerSearchConfigFactory', () => {
  let featureFlagsApi;

  beforeEach(() => {
    const componentSearchConfigFactory = MockService(ComponentSearchConfigFactory);

    featureFlagsApi = {
      isUkLicenseFlag$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        TrimbleContentExplorerSearchConfigFactory,
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: ComponentSearchConfigFactory, useFactory: () => componentSearchConfigFactory },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TrimbleContentExplorerSearchConfigFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the UK config when UK license is used', () => {
    const componentConfig = { providerKey: 'TopazComponent' } as TopazComponentSearchConfig;
    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    jest.spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .mockImplementation((provider, laborUnits) => {
        if (provider === TopazComponentProvider.UK && laborUnits === LaborUnits.TrimbleLabor) {
          return of(componentConfig);
        }
        return EMPTY;
      });

    featureFlagsApi.isUkLicenseFlag$ = of(true);

    const subject = TestBed.inject(TrimbleContentExplorerSearchConfigFactory);

    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(1);
    expect(actualConfigs).toEqual([componentConfig]);
  });

  it('should return the NA config when UK license is not used', () => {
    const componentConfig = { providerKey: 'TopazComponent' } as TopazComponentSearchConfig;
    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    jest.spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .mockImplementation((provider, laborUnits) => {
        if (provider === TopazComponentProvider.NA && laborUnits === LaborUnits.TrimbleLabor) {
          return of(componentConfig);
        }
        return EMPTY;
      });

    featureFlagsApi.isUkLicenseFlag$ = of(false);

    const subject = TestBed.inject(TrimbleContentExplorerSearchConfigFactory);

    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(1);
    expect(actualConfigs).toEqual([componentConfig]);
  });

  it('should cache and return the exact same observable instance on subsequent calls', () => {
    featureFlagsApi.isUkLicenseFlag$ = of(false);
    const subject = TestBed.inject(TrimbleContentExplorerSearchConfigFactory);
    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);

    const spy = jest.spyOn(componentSearchConfigFactory, 'getSearchConfig').mockReturnValue(of({} as any));

    const firstObservable$ = subject.getSearchConfigs();
    const secondObservable$ = subject.getSearchConfigs();

    expect(firstObservable$).toBe(secondObservable$);

    firstObservable$.subscribe();
    secondObservable$.subscribe();

    expect(spy).toHaveBeenCalledTimes(1);
  });

});
