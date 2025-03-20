import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { AssembliesContentSearchProviders } from './assemblies-content-search-providers';
import { TrimbleLibraryAssembliesContentProvider, TrimbleLibraryWorkbenchAssembliesContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { TOPAZ_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';

describe('AssembliesContentSearchProviders', () => {
  let trimbleLibraryAssembliesContentProvider: TrimbleLibraryAssembliesContentProvider;
  let trimbleLibraryWorkbenchAssembliesContentProvider: TrimbleLibraryWorkbenchAssembliesContentProvider;

  beforeEach(() => {
    trimbleLibraryAssembliesContentProvider = MockService(TrimbleLibraryAssembliesContentProvider);
    trimbleLibraryWorkbenchAssembliesContentProvider = MockService(TrimbleLibraryWorkbenchAssembliesContentProvider);

    TestBed.configureTestingModule({
      providers: [
        AssembliesContentSearchProviders,
        { provide: TrimbleLibraryAssembliesContentProvider, useValue: trimbleLibraryAssembliesContentProvider },
        {
          provide: TrimbleLibraryWorkbenchAssembliesContentProvider,
          useValue: trimbleLibraryWorkbenchAssembliesContentProvider,
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesContentSearchProviders);
    expect(subject).toBeTruthy();
  });

  describe('assembliesContentProviders$', () => {
    it(`should return the assembly providers for trimble library assemblies and workbench assemblies`, () => {
      trimbleLibraryAssembliesContentProvider.providerKey = TOPAZ_ASSEMBLIES_PROVIDER_KEY;
      trimbleLibraryWorkbenchAssembliesContentProvider.providerKey = WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
    

      const subject = TestBed.inject(AssembliesContentSearchProviders);
      let assembliesProviders;
      subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

      expect(assembliesProviders[0]).toEqual(trimbleLibraryAssembliesContentProvider);
      expect(assembliesProviders[1]).toEqual(trimbleLibraryWorkbenchAssembliesContentProvider);
    });
  });
});
