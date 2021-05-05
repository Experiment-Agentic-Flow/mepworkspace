import { TestBed } from '@angular/core/testing';
import { Catalog, ContentItem, DiscriminatorIndustry, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ItemLibrarySearchAdapter, ItemLibrarySearchService } from '@hcworkspace/hcui/content-providers/item-library/data-access';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ItemLibraryContentProvider } from './item-library-content-provider';
import { scopeName } from '../../transloco.scope';

describe('Item Library Provider Config', () => {

  beforeEach(() => {
    const itemLibrarySearchAdapterStub = {};
    const itemLibrarySearchServiceStub = {};

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: scopeName } }),
      translate(item) { return item; }
    };

    const stateServiceStub = {
      selectedEstimate$: of(<any>{ industry: DiscriminatorIndustry.Mechanical })
    };

    const licenseFacadeStub = {
      loaded$: of(true),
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
        ItemLibraryContentProvider,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ItemLibrarySearchAdapter, useFactory: () => itemLibrarySearchAdapterStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ItemLibrarySearchService, useFactory: () => itemLibrarySearchServiceStub },
      ]
    });
  });

  describe('constructor()', () => {
    let mockStateService;
    let mockLicenseFacade;

    beforeEach(() => {
      mockStateService = TestBed.inject(StateService);
      mockLicenseFacade = TestBed.inject(LicenseFacade);
    });

    it('should create', () => {
      const subject = TestBed.inject(ItemLibraryContentProvider);

      expect(subject).toBeDefined();
    });

    describe('Content Search Configuration', () => {
      it('should configure the content provider name', () => {
        const subject = TestBed.inject(ItemLibraryContentProvider);

        expect(subject.contentSearchConfig.providerName).toBeDefined();
      });

      it('should configure the provider key to match that of the provider', () => {
        const subject = TestBed.inject(ItemLibraryContentProvider);

        expect(subject.contentSearchConfig.providerKey).toEqual(subject.providerKey);
      });

      it('should configure the content search provider', () => {
        const mockSearchProvider = TestBed.inject(ItemLibrarySearchAdapter);
        const subject = TestBed.inject(ItemLibraryContentProvider);

        expect(subject.contentSearchConfig.searchAdapter).toBe(mockSearchProvider);
      });


      describe('getGridColumns()', () => {
        let mockStateService;
        let mockLicenseFacade;

        beforeEach(() => {
          mockStateService = TestBed.inject(StateService);
          mockLicenseFacade = TestBed.inject(LicenseFacade);
        });

        it('should not return \'material\', \'itemType\' and \'size\' columns if licence is Swiss', () => {
          mockLicenseFacade.featureFlagData$ = of({
            TruEst_UKLicense: false,
            TruEst_SwissLicense: true
          });

          const subject = TestBed.inject(ItemLibraryContentProvider);
          const columnDefs = subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions;

          const columns = columnDefs.filter(col => ['material', 'itemType', 'size'].includes(col.dataField));
          expect(columns.length).toEqual(0);
        });

        it('should not return \'material\' and \'itemType\' if licence is UK', () => {
          mockLicenseFacade.featureFlagData$ = of({
            TruEst_UKLicense: true,
            TruEst_SwissLicense: false
          });

          const subject = TestBed.inject(ItemLibraryContentProvider);
          const columnDefs = subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions;

          const columns = columnDefs.filter(col => ['material', 'itemType'].includes(col.dataField));
          expect(columns.length).toEqual(0);
        });

        it('should not return \'material\' column if the estimate industry is Electrical', () => {
          mockStateService.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

          const subject = TestBed.inject(ItemLibraryContentProvider);
          const columnDefs = subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions;

          const columns = columnDefs.filter(col => ['material'].includes(col.dataField));
          expect(columns.length).toEqual(0);
        });

        it('should return all the columns', () => {
          const subject = TestBed.inject(ItemLibraryContentProvider);
          const columnDefs = subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions;
          expect(columnDefs.length).toEqual(9);
        })
      });
    });

    describe('Content Details', ()=> {
      it('should return the correctly mapped content item', () => {
        const searchService = TestBed.inject(ItemLibrarySearchService);

        searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(of({
          description: 'item-description',
          sizeString: 'size',
          quantityIs: '0',
          pricePer: 100,
          id: 'item-id',
          manufacturer: 'manufacturer',
          catalogNumber: 'catalog-number',
          labor: 10,
          price: 50,
          itemType: 'item-type',
          material: 'material'
        }));

        const subject = TestBed.inject(ItemLibraryContentProvider);

        let item: ContentItem;
        subject.getContentDetails('item-id').subscribe(content => item = content);

        expect(item).toEqual({
          catalog: Catalog.ItemLibrary,
          catalogNumber: 'catalog-number',
          itemDescription: 'item-description',
          itemId: 'item-id',
          itemType: 'item-type',
          laborHours: 10,
          manufacturerName: 'manufacturer',
          materialName: 'material',
          measureType: ItemMeasureType.Count,
          priceLaborUnit: 100,
          priceLaborUnitMeasure: '',
          size: 'size',
          unitPrice: 50
        });
      });

      it('should set default values if the values are undefined or null for the mapped item', () => {
        const searchService = TestBed.inject(ItemLibrarySearchService);

        searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(of({
          description: 'item-description',
          sizeString: 'size',
          quantityIs: '0',
          pricePer: undefined,
          id: 'item-id',
          manufacturer: 'manufacturer',
          catalogNumber: 'catalog-number',
          labor: undefined,
          price: undefined,
          itemType: 'item-type',
          material: 'material'
        }));

        const subject = TestBed.inject(ItemLibraryContentProvider);

        let item: ContentItem;
        subject.getContentDetails('item-id').subscribe(content => item = content);

        expect(item).toEqual({
          catalog: Catalog.ItemLibrary,
          catalogNumber: 'catalog-number',
          itemDescription: 'item-description',
          itemId: 'item-id',
          itemType: 'item-type',
          laborHours: 0,
          manufacturerName: 'manufacturer',
          materialName: 'material',
          measureType: ItemMeasureType.Count,
          priceLaborUnit: 1,
          priceLaborUnitMeasure: '',
          size: 'size',
          unitPrice: 0
        });
      });
    })
  });
});
