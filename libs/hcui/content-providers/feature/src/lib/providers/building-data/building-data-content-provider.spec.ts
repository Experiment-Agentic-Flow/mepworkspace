import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { scopeName } from '../../transloco.scope';
import {
  BuildingDataSearchAdapter,
  BuildingDataSearchService,
} from '@hcworkspace/shared/content-providers/building-data/data-access';
import { BuildingDataContentProvider } from './building-data-content-provider';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

describe('BuildingDataContentProvider', () => {
  beforeEach(() => {
    const buildingDataSearchAdapter = MockService(BuildingDataSearchAdapter);
    const buildingDataSearchService = MockService(BuildingDataSearchService);
    const stateService = MockService(StateService);

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: scopeName } }),
      translate(item) {
        return item;
      },
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        BuildingDataContentProvider,
        { provide: BuildingDataSearchAdapter, useFactory: () => buildingDataSearchAdapter },
        { provide: BuildingDataSearchService, useFactory: () => buildingDataSearchService },
        { provide: StateService, useFactory: () => stateService },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(BuildingDataContentProvider);

    expect(subject).toBeDefined();
  });

  describe('Content Search Configuration', () => {
    it('should configure the content provider name', () => {
      const subject = TestBed.inject(BuildingDataContentProvider);

      expect(subject.contentSearchConfig.providerName).toBeDefined();
    });

    it('should configure the provider key to match that of the provider', () => {
      const subject = TestBed.inject(BuildingDataContentProvider);

      expect(subject.contentSearchConfig.providerKey).toEqual(subject.providerKey);
    });

    it('should configure the content search adapter', () => {
      const mockAdapter = TestBed.inject(BuildingDataSearchAdapter);
      const subject = TestBed.inject(BuildingDataContentProvider);

      expect(subject.contentSearchConfig.searchAdapter).toBe(mockAdapter);
    });

    describe('Results Component Configuration', () => {
      it('should display the Catalogue Number column', () => {
        const subject = TestBed.inject(BuildingDataContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'catalogueNumber',
              caption: 'contentProviders.buildingData.catalogNumber',
              allowFiltering: true,
              allowSorting: true,
            },
          ])
        );
      });

      it('should display the Item Description column', () => {
        const subject = TestBed.inject(BuildingDataContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'longDescription',
              caption: 'contentProviders.buildingData.itemDescription',
              allowSorting: true,
            },
          ])
        );
      });

      it('should display the Material column', () => {
        const subject = TestBed.inject(BuildingDataContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'materialName',
              caption: 'contentProviders.buildingData.material',
              allowFiltering: true,
              allowSorting: true,
            },
          ])
        );
      });

      it('should display the Install Methold column', () => {
        const subject = TestBed.inject(BuildingDataContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'installType',
              caption: 'contentProviders.buildingData.installMethod',
              allowFiltering: true,
              allowSorting: true,
            },
          ])
        );
      });

      it('should display the Item Type column', () => {
        const subject = TestBed.inject(BuildingDataContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'product',
              caption: 'contentProviders.buildingData.itemType',
              allowFiltering: true,
              allowSorting: true,
            },
          ])
        );
      });

      it('should display the Manufacturer column', () => {
        const subject = TestBed.inject(BuildingDataContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'manufacturerName',
              caption: 'contentProviders.buildingData.manufacturer',
              allowFiltering: true,
              allowSorting: true,
            },
          ])
        );
      });
    });
  });

  describe('Content Details', () => {
    it('should get details for the specified item accounting for labor units specified on the estiate', () => {
      const stateService = TestBed.inject(StateService);
      const searchService = TestBed.inject(BuildingDataSearchService);

      stateService.selectedEstimate$ = of({ laborUnits: LaborUnits.TrimbleLabor });
      searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(of(<any>{}));

      const subject = TestBed.inject(BuildingDataContentProvider);

      subject.getContentDetails('item-id').subscribe({
        error: () => {},
      });

      expect(searchService.getItemDetails).toHaveBeenCalledWith('item-id', LaborUnits.TrimbleLabor);
    });

    describe('content mapping', () => {
    
      it('should map catalog always to BuildingData', () => {
        const stateService = TestBed.inject(StateService);
        const searchService = TestBed.inject(BuildingDataSearchService);

        stateService.selectedEstimate$ = of({});
        searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
          of({ sizes: [] })
        );

        const subject = TestBed.inject(BuildingDataContentProvider);

        let itemDetails;
        subject.getContentDetails('item-id').subscribe(
          (details) => (itemDetails = details),
          () => {}
        );

        expect(itemDetails.catalog).toEqual(Catalog.BuildingData);
      });

      it('should map item-id', () => {
        const stateService = TestBed.inject(StateService);
        const searchService = TestBed.inject(BuildingDataSearchService);

        stateService.selectedEstimate$ = of({});
        searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
          of({
            fittingEntryID: 'fitting-id',
            sizes: [],
          })
        );

        const subject = TestBed.inject(BuildingDataContentProvider);

        let itemDetails;
        subject.getContentDetails('item-id').subscribe(
          (details) => (itemDetails = details),
          () => {}
        );

        expect(itemDetails.itemId).toEqual('fitting-id');
      });

      it('should map manufacturer name', () => {
        const stateService = TestBed.inject(StateService);
        const searchService = TestBed.inject(BuildingDataSearchService);

        stateService.selectedEstimate$ = of({});
        searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
          of({
            manufacturerName: 'manufacturer-name',
            sizes: [],
          })
        );

        const subject = TestBed.inject(BuildingDataContentProvider);

        let itemDetails;
        subject.getContentDetails('item-id').subscribe(
          (details) => (itemDetails = details),
          () => {}
        );

        expect(itemDetails.manufacturerName).toEqual('manufacturer-name');
      });

      it('should map item description', () => {
        const stateService = TestBed.inject(StateService);
        const searchService = TestBed.inject(BuildingDataSearchService);

        stateService.selectedEstimate$ = of({});
        searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
          of({
            longDescription: 'item-description',
            sizes: [],
          })
        );

        const subject = TestBed.inject(BuildingDataContentProvider);

        let itemDetails;
        subject.getContentDetails('item-id').subscribe(
          (details) => (itemDetails = details),
          () => {}
        );

        expect(itemDetails.itemDescription).toEqual('item-description');
      });

      it('should map item type', () => {
        const stateService = TestBed.inject(StateService);
        const searchService = TestBed.inject(BuildingDataSearchService);

        stateService.selectedEstimate$ = of({});
        searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
          of({
            product: 'pipe',
            sizes: [],
          })
        );

        const subject = TestBed.inject(BuildingDataContentProvider);

        let itemDetails;
        subject.getContentDetails('item-id').subscribe(
          (details) => (itemDetails = details),
          () => {}
        );

        expect(itemDetails.itemType).toEqual('pipe');
      });

      it('should map priceLaborUnit always to one', () => {
        const stateService = TestBed.inject(StateService);
        const searchService = TestBed.inject(BuildingDataSearchService);

        stateService.selectedEstimate$ = of({});
        searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
          of({ sizes: [] })
        );

        const subject = TestBed.inject(BuildingDataContentProvider);

        let itemDetails;
        subject.getContentDetails('item-id').subscribe(
          (details) => (itemDetails = details),
          () => {}
        );

        expect(itemDetails.priceLaborUnit).toEqual(1);
      });

      describe('priceLaborUnitMeasure', () => {
        it('should be mapped to "E" when the item is count based', () => {
          const stateService = TestBed.inject(StateService);
          const searchService = TestBed.inject(BuildingDataSearchService);
  
          stateService.selectedEstimate$ = of({});
          searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
            of({
              product: 'gasket',
              sizes: [],
            })
          );
  
          const subject = TestBed.inject(BuildingDataContentProvider);
  
          let itemDetails;
          subject.getContentDetails('item-id').subscribe(
            (details) => (itemDetails = details),
            () => {}
          );
  
          expect(itemDetails.priceLaborUnitMeasure).toEqual('E');
        });

        it('should be mapped to "Ft" when the item is length based', () => {
          const stateService = TestBed.inject(StateService);
          const searchService = TestBed.inject(BuildingDataSearchService);
  
          stateService.selectedEstimate$ = of({});
          searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
            of({
              product: 'pipe',
              sizes: [],
            })
          );
  
          const subject = TestBed.inject(BuildingDataContentProvider);
  
          let itemDetails;
          subject.getContentDetails('item-id').subscribe(
            (details) => (itemDetails = details),
            () => {}
          );
  
          expect(itemDetails.priceLaborUnitMeasure).toEqual('Ft');
        });
      });

      describe('measureType', () => {
        it('should be mapped to "Count" when the item type is not a pipe', () => {
          const stateService = TestBed.inject(StateService);
          const searchService = TestBed.inject(BuildingDataSearchService);
  
          stateService.selectedEstimate$ = of({});
          searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
            of({
              product: 'gasket',
              sizes: [],
            })
          );
  
          const subject = TestBed.inject(BuildingDataContentProvider);
  
          let itemDetails;
          subject.getContentDetails('item-id').subscribe(
            (details) => (itemDetails = details),
            () => {}
          );
  
          expect(itemDetails.measureType).toEqual(ItemMeasureType.Count);
        });

        it('should be mapped to "Length" when the item type is "pipe"', () => {
          const stateService = TestBed.inject(StateService);
          const searchService = TestBed.inject(BuildingDataSearchService);
  
          stateService.selectedEstimate$ = of({});
          searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
            of({
              product: 'pipe',
              sizes: [],
            })
          );
  
          const subject = TestBed.inject(BuildingDataContentProvider);
  
          let itemDetails;
          subject.getContentDetails('item-id').subscribe(
            (details) => (itemDetails = details),
            () => {}
          );
  
          expect(itemDetails.measureType).toEqual(ItemMeasureType.Length);
        });
      });

      describe('catalogNumber', () => {
        it('should be mapped to the first sizes order number when there is one or more sizes', () => {
          const stateService = TestBed.inject(StateService);
          const searchService = TestBed.inject(BuildingDataSearchService);
  
          stateService.selectedEstimate$ = of({});
          searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
            of({
              sizes: [{ orderNumber: 'order-number-001'}, { orderNumber: 'order-number-002'}],
            })
          );
  
          const subject = TestBed.inject(BuildingDataContentProvider);
  
          let itemDetails;
          subject.getContentDetails('item-id').subscribe(
            (details) => (itemDetails = details),
            () => {}
          );
  
          expect(itemDetails.catalogNumber).toEqual('order-number-001');
        });

        it('should be empty when there are no sizes', () => {
          const stateService = TestBed.inject(StateService);
          const searchService = TestBed.inject(BuildingDataSearchService);
  
          stateService.selectedEstimate$ = of({});
          searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
            of({
              sizes: [],
            })
          );
  
          const subject = TestBed.inject(BuildingDataContentProvider);
  
          let itemDetails;
          subject.getContentDetails('item-id').subscribe(
            (details) => (itemDetails = details),
            () => {}
          );
  
          expect(itemDetails.catalogNumber).toEqual('');
        });
      });

      describe('size', () => {
        it('should be mapped to the first size when there is only one size', () => {
          const stateService = TestBed.inject(StateService);
          const searchService = TestBed.inject(BuildingDataSearchService);
  
          stateService.selectedEstimate$ = of({});
          searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
            of({
              sizes: [{ nominalSize: 'size-1'}],
            })
          );
  
          const subject = TestBed.inject(BuildingDataContentProvider);
  
          let itemDetails;
          subject.getContentDetails('item-id').subscribe(
            (details) => (itemDetails = details),
            () => {}
          );
  
          expect(itemDetails.size).toEqual('size-1');
        });

        it('should be empty when there are multiple sizes', () => {
          const stateService = TestBed.inject(StateService);
          const searchService = TestBed.inject(BuildingDataSearchService);
  
          stateService.selectedEstimate$ = of({});
          searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
            of({
              sizes: [{ nominalSize: 'size-1'}, { nominalSize: 'size-2'}],
            })
          );
  
          const subject = TestBed.inject(BuildingDataContentProvider);
  
          let itemDetails;
          subject.getContentDetails('item-id').subscribe(
            (details) => (itemDetails = details),
            () => {}
          );
  
          expect(itemDetails.size).toBeUndefined();
        });

        it('should be empty when there are no sizes', () => {
          const stateService = TestBed.inject(StateService);
          const searchService = TestBed.inject(BuildingDataSearchService);
  
          stateService.selectedEstimate$ = of({});
          searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
            of({
              sizes: [{ nominalSize: 'size-1'}, { nominalSize: 'size-2'}],
            })
          );
  
          const subject = TestBed.inject(BuildingDataContentProvider);
  
          let itemDetails;
          subject.getContentDetails('item-id').subscribe(
            (details) => (itemDetails = details),
            () => {}
          );
  
          expect(itemDetails.size).toBeUndefined();
        });
      });

      describe('labor hours', () => {
        it('should be mapped to the first sizes labor value when there is a single size', () => {
          const stateService = TestBed.inject(StateService);
          const searchService = TestBed.inject(BuildingDataSearchService);
  
          stateService.selectedEstimate$ = of({});
          searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
            of({
              sizes: [{ laborHours: 123}],
            })
          );
  
          const subject = TestBed.inject(BuildingDataContentProvider);
  
          let itemDetails;
          subject.getContentDetails('item-id').subscribe(
            (details) => (itemDetails = details),
            () => {}
          );
  
          expect(itemDetails.laborHours).toEqual(123);
        });

        it('should be mapped to 0 when there are multiple sizes', () => {
          const stateService = TestBed.inject(StateService);
          const searchService = TestBed.inject(BuildingDataSearchService);
  
          stateService.selectedEstimate$ = of({});
          searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
            of({
              sizes: [{ laborHours: 123}, { laborHours: 234}],
            })
          );
  
          const subject = TestBed.inject(BuildingDataContentProvider);
  
          let itemDetails;
          subject.getContentDetails('item-id').subscribe(
            (details) => (itemDetails = details),
            () => {}
          );
  
          expect(itemDetails.laborHours).toEqual(0);
        });
      });

      describe('unit price', () => {
        it('should be mapped to the first sizes price value when there is a single size', () => {
          const stateService = TestBed.inject(StateService);
          const searchService = TestBed.inject(BuildingDataSearchService);
  
          stateService.selectedEstimate$ = of({});
          searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
            of({
              sizes: [{ unitPrice: 123}],
            })
          );
  
          const subject = TestBed.inject(BuildingDataContentProvider);
  
          let itemDetails;
          subject.getContentDetails('item-id').subscribe(
            (details) => (itemDetails = details),
            () => {}
          );
  
          expect(itemDetails.unitPrice).toEqual(123);
        });

        it('should be mapped to 0 when there are multiple sizes', () => {
          const stateService = TestBed.inject(StateService);
          const searchService = TestBed.inject(BuildingDataSearchService);
  
          stateService.selectedEstimate$ = of({});
          searchService.getItemDetails = jasmine.createSpy('getItemDetails').and.returnValue(
            of({
              sizes: [{ unitPrice: 123}, { unitPrice: 234}],
            })
          );
  
          const subject = TestBed.inject(BuildingDataContentProvider);
  
          let itemDetails;
          subject.getContentDetails('item-id').subscribe(
            (details) => (itemDetails = details),
            () => {}
          );
  
          expect(itemDetails.unitPrice).toEqual(0);
        });
      });
    });
  });
});
