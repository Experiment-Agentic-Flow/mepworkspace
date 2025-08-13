import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { filter } from 'rxjs/operators';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { featureScopeName } from '../../transloco.scope';
import { DiscoveryHvacRectangularProvider } from './hvac-rectangular-content-provider';
import {
  DiscoverySearchRectangularAdapter,
  DiscoverySearchService,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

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

    const discoverySearchServiceStub = MockService(DiscoverySearchService, {
      getItemDetails() {
        return EMPTY;
      },
    });

    const estimatesApiStub = MockService(EstimatesApi, {
      laborUnits$: of(LaborUnits.TrimbleLabor),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        DiscoveryHvacRectangularProvider,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        {
          provide: DiscoverySearchRectangularAdapter,
          useFactory: () => MockService(DiscoverySearchRectangularAdapter),
        },
        { provide: DiscoverySearchService, useFactory: () => discoverySearchServiceStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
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

    describe('Results Component Configuration', () => {
      it('should display the Item Description column', () => {
        translationLoaded = true;
        const subject = TestBed.inject(DiscoveryHvacRectangularProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.gridOptions.columns[0]).toEqual(
          jasmine.objectContaining({
            dataField: 'itemDescription',
            caption: 'description',
          })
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
        contributors: [],
      } as any;
      searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(of(itemDetails));
      const subject = TestBed.inject(DiscoveryHvacRectangularProvider);

      const emits = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(searchService.getItemDetails).toHaveBeenCalled();
    });

    [
      { measureType: 'CouNT', result: ItemMeasureType.Count },
      { measureType: 'LenGTH', result: ItemMeasureType.Length },
    ].forEach((testCase) => {
      it('should cast the measuretype string to an enum regardless of case', () => {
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
            measureType: testCase.measureType,
          },
          contributors: [],
        } as any;
        searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(of(itemDetails));
        const subject = TestBed.inject(DiscoveryHvacRectangularProvider);

        const emits = [];
        subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

        expect(emits[0].measureType).toEqual(testCase.result);
      });
    });
  });
});
