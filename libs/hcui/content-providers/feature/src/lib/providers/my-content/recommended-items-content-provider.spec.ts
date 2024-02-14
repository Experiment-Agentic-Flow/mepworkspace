import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  RecommendedItemsSearchAdapter,
  RecommendedItemsSearchService,
} from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { RecommendedItemsContentProvider } from './recommended-items-content-provider';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { featureScopeName } from '../../transloco.scope';

describe('RecommendedItemsContentProvider', () => {
  beforeEach(() => {
    const recommendedItemsSearchAdapter = MockService(RecommendedItemsSearchAdapter);

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: featureScopeName } }),
      translate(item) {
        return item;
      },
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
        TranslocoLocaleModule
      ],
      providers: [
        RecommendedItemsContentProvider,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: RecommendedItemsSearchAdapter, useFactory: () => recommendedItemsSearchAdapter },
      ],
    });
  });

  describe('constructor()', () => {
    it('should create', () => {
      const subject = TestBed.inject(RecommendedItemsContentProvider);

      expect(subject).toBeDefined();
    });

    describe('Content Search Configuration', () => {
      it('should configure the content provider name', () => {
        const subject = TestBed.inject(RecommendedItemsContentProvider);
        
        expect(subject.contentSearchConfig.providerName).toBe(
          'contentProviders.recommendedItems.providerName'
        );

        expect(subject.contentSearchConfig.providerName).toBeDefined();
      });

      it('should configure the provider key to match that of the provider', () => {
        const subject = TestBed.inject(RecommendedItemsContentProvider);

        expect(subject.contentSearchConfig.providerKey).toEqual(subject.providerKey);
      });

      it('should configure the content search adapter', () => {
        const mockSearchAdapter = TestBed.inject(RecommendedItemsSearchAdapter);
        const subject = TestBed.inject(RecommendedItemsContentProvider);

        expect(subject.contentSearchConfig.searchAdapter).toBe(mockSearchAdapter);
      });
    });
  });

  describe('getGridColumns()', () => {
    it('should return all the columns', () => {
      const subject = TestBed.inject(RecommendedItemsContentProvider);
      const columnDefs = subject.contentSearchConfig.components.resultsComponent.componentConfig.gridOptions.columns;
      expect(columnDefs.length).toEqual(1);
    });
  });

  describe('getContentDetails()', () => {
    it('should return null', () => {
      const subject = TestBed.inject(RecommendedItemsContentProvider);

      expect(subject.getContentDetails('123456')).toBeNull();
    });
  });
});