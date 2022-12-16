import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { filter } from 'rxjs/operators';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { scopeName } from '../../transloco.scope';
import { DiscoveryHvacRectangularProvider } from './hvac-rectangular-content-provider';
import {
  DiscoverySearchRectangularAdapter,
  DiscoverySearchService,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { StateService } from '../../application-services/state.service';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';

describe('HvacRectangularContentProvider', () => {
  let translationLoaded: boolean;
  beforeEach(() => {
    translationLoaded = false;
    const translocoServiceStub = MockService(TranslocoService, <any>{
      selectTranslate(key) {
        let translation: string;

        switch (key) {
          case `topaz.providerName`:
            translation = 'providerName';
            break;
          case `topaz.rectangular`:
            translation = 'rectangular';
            break;
          case `topaz.description`:
            translation = 'description';
            break;
        }

        return new BehaviorSubject(translation).asObservable().pipe(filter(() => translationLoaded));
      },
    });

    const stateServiceStub = MockService(StateService, {
      isSplitPriceLaborEnabled$: of(false),
    });

    const discoverySearchServiceStub = MockService(DiscoverySearchService, {
      getItemDetails() {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DiscoveryHvacRectangularProvider,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        {
          provide: DiscoverySearchRectangularAdapter,
          useFactory: () => MockService(DiscoverySearchRectangularAdapter),
        },
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: scopeName,
          },
          multi: true,
        },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DiscoveryHvacRectangularProvider);

    expect(subject).toBeDefined();
  });

  describe('Content Search Configuration', () => {
    it('should configure the content provider name', () => {
      translationLoaded = true;
      const subject = TestBed.inject(DiscoveryHvacRectangularProvider);

      expect(subject.contentSearchConfig.providerName).toBeDefined();
    });

    it('should configure the provider key to match that of the provider', () => {
      translationLoaded = true;
      const subject = TestBed.inject(DiscoveryHvacRectangularProvider);

      expect(subject.contentSearchConfig.providerKey).toEqual(subject.providerKey);
    });

    it('should configure the content search adapter', () => {
      translationLoaded = true;
      const mockAdapter = TestBed.inject(DiscoverySearchRectangularAdapter);
      const subject = TestBed.inject(DiscoveryHvacRectangularProvider);

      expect(subject.contentSearchConfig.searchAdapter).toBe(mockAdapter);
    });

    it('should set continent code as NA and trade discipline as electrical into the search provider filters', () => {
      translationLoaded = true;
      const subject = TestBed.inject(DiscoveryHvacRectangularProvider);

      expect(subject.contentSearchConfig.searchAdapter.contentFilters).toEqual([{
        property: 'ContinentCode',
        values: ['NA'],
      },
      {
        property: 'TradeDisciplines',
        values: ['electrical'],
      }]);
    });

    describe('Results Component Configuration', () => {
      it('should display the Item Description column', () => {
        translationLoaded = true;
        const subject = TestBed.inject(DiscoveryHvacRectangularProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'itemDescription',
              caption: 'description',
            },
          ])
        );
      });
    });
  });

  describe('getContentDetails', () => {
    it('should call search method', () => {
      const searchService = TestBed.inject(DiscoverySearchService);
      const itemDetails: DiscoveryItemResponse = {
        componentId: 'component-id-1',
        componentName: 'component-name-1',
        references: {
          catalogNumber: 'catalog-number-1',
        },
        product: {
          class: 'class-1',
          description: 'description-1',
          manufacturerName: 'manufacturer-name-1',
        },
        attributes: {
          measureType: 'measure-type-1',
        },
        contributors: [
        ],
      } as any;
      searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(of(itemDetails));
      const subject = TestBed.inject(DiscoveryHvacRectangularProvider);

      const emits = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(searchService.getItemDetails).toHaveBeenCalled();
    });
  });
});
