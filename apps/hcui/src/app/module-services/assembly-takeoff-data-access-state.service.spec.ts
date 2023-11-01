import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { AssemblyTakeoffDataAccessStateService } from './assembly-takeoff-data-access-state.service';
import { EMPTY, of } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';

describe('AssemblyTakeoffDataAccessStateService', () => {
  const contentProviderFactoryStub = <any>{
    get takeoffAssemblyFavoritesContentProviders$() {
      return EMPTY;
    },
    get assembliesContentProviders$() {
      return EMPTY;
    },
    get libraryContentProviders$() {
      return EMPTY;
    },
  };

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        AssemblyTakeoffDataAccessStateService,
        {
          provide: ContentProviderFactory,
          useFactory: () => contentProviderFactoryStub,
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssemblyTakeoffDataAccessStateService);
    expect(subject).toBeTruthy();
  });

  describe('libraryContentProviders$', () => {
    it('should set with the libraryContentProviders$ from ContentProviderFactory', () => {
      const contentProviderFactory: ContentProviderFactory = TestBed.inject(ContentProviderFactory);
      const expectedLibraryContentProvider = <ContentProvider[]>[
        {
          providerKey: 'library',
          contentSearchConfig: <any>{ providerName: 'library' },
        },
      ];
      spyOnProperty(contentProviderFactory, 'libraryContentProviders$').and.returnValue(
        of(expectedLibraryContentProvider)
      );
  
      const service: AssemblyTakeoffDataAccessStateService  = TestBed.inject(AssemblyTakeoffDataAccessStateService);
      const result = [];
      service.libraryContentProviders$.subscribe((res) => result.push(res));
  
      expect(result[0]).toEqual(expectedLibraryContentProvider);
    });
  });

  describe('assembliesContentProviders$', () => {
    it('should set with the assembliesContentProviders$ from ContentProviderFactory', () => {
      const contentProviderFactory: ContentProviderFactory = TestBed.inject(ContentProviderFactory);
      const expectedAssembliesContentProvider = <ContentProvider[]>[
        {
          providerKey: 'assemblies',
          contentSearchConfig: <any>{ providerName: 'assemblies' },
        },
      ];
      spyOnProperty(contentProviderFactory, 'assembliesContentProviders$').and.returnValue(
        of(expectedAssembliesContentProvider)
      );
  
      const service: AssemblyTakeoffDataAccessStateService  = TestBed.inject(AssemblyTakeoffDataAccessStateService);
      const result = [];
      service.assembliesContentProviders$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(expectedAssembliesContentProvider);
    });
  });

  describe('favoriteItemsContentProviders$', () => {
    it('should set with the favoriteItemsContentProviders$ from ContentProviderFactory', () => {
      const contentProviderFactory: ContentProviderFactory = TestBed.inject(ContentProviderFactory);
      const expectedFavoritesContentProvider = <ContentProvider[]>[
        {
          providerKey: 'noAssembliesFavorites',
          contentSearchConfig: <any>{ providerName: 'favorites' },
        },
      ];
      spyOnProperty(contentProviderFactory, 'takeoffAssemblyFavoritesContentProviders$').and.returnValue(
        of(expectedFavoritesContentProvider)
      );
      const service: AssemblyTakeoffDataAccessStateService  = TestBed.inject(AssemblyTakeoffDataAccessStateService);
      const result = [];
      service.favoriteItemsContentProviders$.subscribe((res) => result.push(res));
  
      expect(result[0]).toEqual(expectedFavoritesContentProvider);
    });
  });
});
