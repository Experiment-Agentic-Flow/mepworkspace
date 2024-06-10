import { TestBed } from '@angular/core/testing';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { EMPTY, of } from 'rxjs';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TrimbleLibraryContentProviderFactory } from '../services/factories/trimble-item-library-content-provider.factory';
import { TrimbleItemLibraryStateService } from './trimble-item-library-feature-state.service'

describe('AssemblyTakeoffDataAccessStateService', () => {
  const trimbleLibraryContentProviderFactoryStub = {
    get contentProviders$() {
      return EMPTY;
    },
  };

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        TrimbleItemLibraryStateService,
        {
          provide: TrimbleLibraryContentProviderFactory,
          useFactory: () => trimbleLibraryContentProviderFactoryStub,
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TrimbleItemLibraryStateService);
    expect(subject).toBeTruthy();
  });

  describe('contentProviders$', () => {
    it('should set with the contentProviders$ from ContentProviderFactory', () => {
      const contentProviderFactory: TrimbleLibraryContentProviderFactory = TestBed.inject(TrimbleLibraryContentProviderFactory);
      const expectedContentProvider = <ContentProvider[]>[
        {
          providerKey: 'TopazComponent',
          contentSearchConfig: { providerName: 'Trade Service' } as ContentSearchProviderConfig,
        },
      ];
      spyOnProperty(contentProviderFactory, 'contentProviders$').and.returnValue(
        of(expectedContentProvider)
      );

      const service: TrimbleItemLibraryStateService  = TestBed.inject(TrimbleItemLibraryStateService);
      const result = [];
      service.contentProviders$.subscribe((res) => result.push(res));
  
      expect(result[0]).toEqual(expectedContentProvider);
    });
  });
});
