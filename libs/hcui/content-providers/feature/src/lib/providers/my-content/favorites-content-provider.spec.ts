import { TestBed } from '@angular/core/testing';
import { Catalog, ContentItem, DiscriminatorIndustry, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { FavoritesSearchAdapter, FavoritesSearchService } from '@hcworkspace/hcui/content-providers/my-content/data-access';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { FavoritesContentProvider } from './favorites-content-provider';
import { scopeName } from '../../transloco.scope';

describe('Favorites Provider Config', () => {

  beforeEach(() => {
    const favoritesSearchAdapterStub = {};
    const favoritesSearchServiceStub = {};

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: scopeName } }),
      translate(item) { return item; },
    };

    const stateServiceStub = {
      selectedEstimate$: of(<any>{ industry: DiscriminatorIndustry.Mechanical }),
      featureFlagData$: of({
        TruEst_UKLicense: false,
        TruEst_SwissLicense: false
      })
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule
      ],
      providers: [
        FavoritesContentProvider,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: FavoritesSearchAdapter, useFactory: () => favoritesSearchAdapterStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: FavoritesSearchService, useFactory: () => favoritesSearchServiceStub },
      ]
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
    });
  });

  describe('getTranslatedFavoriteSource()', () => {
    it('should return the translation for Assemblies', () => {
      const translocoServiceStub = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoServiceStub, 'translate');
      const subject = TestBed.inject(FavoritesContentProvider);

      subject.getTranslatedFavoriteSource('Assemblies');

      expect(translateSpy).toHaveBeenCalledWith('source.Assemblies');
    });

    it('should return the translation for Item Library', () => {
      const translocoServiceStub = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translocoServiceStub, 'translate');
      const subject = TestBed.inject(FavoritesContentProvider);

      subject.getTranslatedFavoriteSource('ItemLibrary');

      expect(translateSpy).toHaveBeenCalledWith('source.ItemLibrary');
    });

    it('should return the input string if there is no match', () => {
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

    it('should not return \'itemType\' and \'size\' columns if licence is Swiss', () => {
      mockStateService.featureFlagData$ = of({
        TruEst_UKLicense: false,
        TruEst_SwissLicense: true
      });

      const subject = TestBed.inject(FavoritesContentProvider);
      const columnDefs = subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions;

      const columns = columnDefs.filter(col => ['itemType', 'size'].includes(col.dataField));
      expect(columns.length).toEqual(0);
    });

    it('should not return and \'itemType\' if licence is UK', () => {
      mockStateService.featureFlagData$ = of({
        TruEst_UKLicense: true,
        TruEst_SwissLicense: false
      });

      const subject = TestBed.inject(FavoritesContentProvider);
      const columnDefs = subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions;

      const columns = columnDefs.filter(col => ['itemType'].includes(col.dataField));
      expect(columns.length).toEqual(0);
    });

    it('should return all the columns', () => {
      const subject = TestBed.inject(FavoritesContentProvider);
      const columnDefs = subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions;
      expect(columnDefs.length).toEqual(6);
    })
  });

});
