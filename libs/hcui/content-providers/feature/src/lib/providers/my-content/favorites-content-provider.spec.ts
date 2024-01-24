import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  FavoritesSearchAdapter,
  FavoritesSearchService,
} from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { featureScopeName } from '../../transloco.scope';
import { FavoritesContentProvider } from './favorites-content-provider';

describe('Favorites Content Provider', () => {
  beforeEach(() => {
    const favoritesSearchAdapterStub = {};
    const favoritesSearchServiceStub = {};

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: featureScopeName } }),
      translate(item) {
        return item;
      },
    };

    const stateServiceStub = {
      selectedEstimate$: of(<any>{ industry: DiscriminatorIndustry.Mechanical }),
      featureFlagData$: of({
        TruEst_UKLicense: false,
      }),
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        FavoritesContentProvider,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: FavoritesSearchAdapter, useFactory: () => favoritesSearchAdapterStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: FavoritesSearchService, useFactory: () => favoritesSearchServiceStub },
      ],
    });
  });

  describe('constructor()', () => {
    let mockStateService;

    beforeEach(() => {
      mockStateService = TestBed.inject(StateService);
    });

    it('should create', () => {
      const subject = TestBed.inject(FavoritesContentProvider);

      expect(subject).toBeDefined();
    });

    describe('Content Search Configuration', () => {
      it('should configure the content provider name', () => {
        const subject = TestBed.inject(FavoritesContentProvider);

        expect(subject.contentSearchConfig.providerName).toBeDefined();
      });

      it('should configure the provider key to match that of the provider', () => {
        const subject = TestBed.inject(FavoritesContentProvider);

        expect(subject.contentSearchConfig.providerKey).toEqual(subject.providerKey);
      });

      it('should configure the content search adapter', () => {
        const mockSearchAdapter = TestBed.inject(FavoritesSearchAdapter);
        const subject = TestBed.inject(FavoritesContentProvider);

        expect(subject.contentSearchConfig.searchAdapter).toBe(mockSearchAdapter);
      });

      it('should set the beforeYouSearch text on the content search results component config using translations', () => {
        const subject = TestBed.inject(FavoritesContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.beginYourSearchTextTitle).toBe(
          'contentProviders.favorites.beginYourSearchTextTitle'
        );
        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.beginYourSearchTextMessage).toBe(
          'contentProviders.favorites.beginYourSearchTextMessage'
        );
      });
    });
  });

  describe('getTranslatedFavoriteSource()', () => {
    it('should translate the input string if it is a member of Catalog enum', () => {
      const translocoServiceStub = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoServiceStub, 'translate');
      const subject = TestBed.inject(FavoritesContentProvider);

      subject.getTranslatedFavoriteSource('Assemblies');

      expect(translateSpy).toHaveBeenCalledWith('source.Assemblies');
    });

    it('should not translate the input string if is not a member of Catalog enum', () => {
      const subject = TestBed.inject(FavoritesContentProvider);

      const result = subject.getTranslatedFavoriteSource('Grogu');

      expect(result).toEqual('Grogu');
    });
  });

  describe('getGridColumns()', () => {
    let mockStateService;

    beforeEach(() => {
      mockStateService = TestBed.inject(StateService);
    });

    it('should return all the columns', () => {
      const subject = TestBed.inject(FavoritesContentProvider);
      const columnDefs = subject.contentSearchConfig.components.resultsComponent.componentConfig.gridOptions.columns;
      expect(columnDefs.length).toEqual(6);
    });
  });

  describe('getContentDetails()', () => {
    it('should return null', () => {
      const subject = TestBed.inject(FavoritesContentProvider);

      expect(subject.getContentDetails('123456')).toBeNull();
    });

    it('should not translate the input string if is not a member of Catalog enum', () => {
      const subject = TestBed.inject(FavoritesContentProvider);

      const result = subject.getTranslatedFavoriteSource('Grogu');

      expect(result).toEqual('Grogu');
    });
  });
});
