import { TestBed } from '@angular/core/testing';
import {
  TrimbleLibraryAssembliesContentProvider,
  TrimbleLibraryContentProvider,
  TrimbleLibrarySeededWorkbenchAssembliesContentProvider,
  TrimbleLibraryWorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { TOPAZ_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import {
  SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
  WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AssembliesContentProviderFactory } from './assemblies-content-provider-factory';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('AssembliesContentProviderFactory', () => {
  let mockItemLibraryContentProvider;
  let trimbleLibraryContentProvider: TrimbleLibraryContentProvider;
  let trimbleLibraryAssembliesContentProvider: TrimbleLibraryAssembliesContentProvider;
  let trimbleLibraryWorkbenchAssembliesContentProvider: TrimbleLibraryWorkbenchAssembliesContentProvider;
  let trimbleLibrarySeededWorkbenchAssembliesContentProvider: TrimbleLibrarySeededWorkbenchAssembliesContentProvider;

  beforeEach(() => {
    const itemLibraryContentProvider = {};
    const estimatesApi = {
      selectedEstimate$: of(<any>{}),
    };
    trimbleLibraryContentProvider = MockService(TrimbleLibraryContentProvider);
    trimbleLibraryAssembliesContentProvider = MockService(TrimbleLibraryAssembliesContentProvider);
    trimbleLibraryWorkbenchAssembliesContentProvider = MockService(TrimbleLibraryWorkbenchAssembliesContentProvider);
    trimbleLibrarySeededWorkbenchAssembliesContentProvider = MockService(
      TrimbleLibrarySeededWorkbenchAssembliesContentProvider
    );

    TestBed.configureTestingModule({
      providers: [
        AssembliesContentProviderFactory,
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: ItemLibraryContentProvider, useFactory: () => itemLibraryContentProvider },
        { provide: TrimbleLibraryContentProvider, useValue: trimbleLibraryContentProvider },
        { provide: TrimbleLibraryAssembliesContentProvider, useValue: trimbleLibraryAssembliesContentProvider },
        {
          provide: TrimbleLibraryWorkbenchAssembliesContentProvider,
          useValue: trimbleLibraryWorkbenchAssembliesContentProvider,
        },
        {
          provide: TrimbleLibrarySeededWorkbenchAssembliesContentProvider,
          useValue: trimbleLibrarySeededWorkbenchAssembliesContentProvider,
        },
      ],
    });

    mockItemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
    mockItemLibraryContentProvider.providerName = 'Item Library';
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  describe('assembliesContentProviders$', () => {
    it(`should return single assemblies provider for any region: TrimbleLibraryAssembliesContentProvider type`, () => {
      trimbleLibraryAssembliesContentProvider.providerKey = TOPAZ_ASSEMBLIES_PROVIDER_KEY;
      trimbleLibraryWorkbenchAssembliesContentProvider.providerKey = WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
      trimbleLibrarySeededWorkbenchAssembliesContentProvider.providerKey = SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimate$ = of({ industry: Industry.Electrical } as Estimate);

      const subject = TestBed.inject(AssembliesContentProviderFactory);
      let assembliesProviders;
      subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

      expect(assembliesProviders[0]).toEqual(trimbleLibraryAssembliesContentProvider);
      expect(assembliesProviders[1]).toEqual(trimbleLibraryWorkbenchAssembliesContentProvider);
      expect(assembliesProviders[2]).toEqual(trimbleLibrarySeededWorkbenchAssembliesContentProvider);
    });
  });

  it(`should return single workbench assemblies provider for supported region: TrimbleLibraryWorkbenchAssembliesContentProvider type`, () => {
    trimbleLibraryWorkbenchAssembliesContentProvider.providerKey = WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
    trimbleLibrarySeededWorkbenchAssembliesContentProvider.providerKey = SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
    const estimatesApi = TestBed.inject(EstimatesApi);
    estimatesApi.selectedEstimate$ = of({ industry: Industry.Electrical } as Estimate);

    const subject = TestBed.inject(AssembliesContentProviderFactory);
    let assembliesProviders;
    subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

    expect(assembliesProviders).toEqual([
      trimbleLibraryAssembliesContentProvider,
      trimbleLibraryWorkbenchAssembliesContentProvider,
      trimbleLibrarySeededWorkbenchAssembliesContentProvider,
    ]);
  });

  describe('libraryContentProviders$', () => {
    it('should return TrimbleLibraryContentProvider and ItemLibraryProvider', (done) => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimate$ = of({ industry: Industry.Electrical } as Estimate);

      const subject = TestBed.inject(AssembliesContentProviderFactory);

      subject.libraryContentProviders$.subscribe((configs) => {
        expect(configs).toEqual([trimbleLibraryContentProvider, mockItemLibraryContentProvider]);
        done();
      });
    });
  });
});
