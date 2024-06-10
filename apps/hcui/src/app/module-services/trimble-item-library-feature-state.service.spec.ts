import { TestBed } from '@angular/core/testing';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { EMPTY, of } from 'rxjs';
import { TrimbleItemLibraryContentProviderFactory } from '../services/factories/trimble-item-library-content-provider.factory';
import { TrimbleItemLibraryStateService } from './trimble-item-library-feature-state.service';

describe('TrimbleItemLibraryStateService', () => {
  const trimbleItemLibraryContentProviderFactory = {
    get contentProviders$() {
      return EMPTY;
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TrimbleItemLibraryStateService,
        {
          provide: TrimbleItemLibraryContentProviderFactory,
          useFactory: () => trimbleItemLibraryContentProviderFactory,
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
      const contentProviderFactory: TrimbleItemLibraryContentProviderFactory = TestBed.inject(TrimbleItemLibraryContentProviderFactory);
      const expectedContentProvider = <ContentProvider[]>[
        {
          providerKey: 'TopazComponent',
          contentSearchConfig: { providerName: 'Trade Service' } as ContentSearchProviderConfig,
        },
      ];
      spyOnProperty(contentProviderFactory, 'contentProviders$').and.returnValue(
        of(expectedContentProvider)
      );

      const service: TrimbleItemLibraryStateService = TestBed.inject(TrimbleItemLibraryStateService);
      const result = [];
      service.contentProviders$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(expectedContentProvider);
    });
  });
});
