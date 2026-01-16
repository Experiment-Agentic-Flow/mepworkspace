import { TestBed } from '@angular/core/testing';
import {
  AssemblyType,
  CalculationBaseType,
  Catalog,
  ContentItem,
  ContentItemSize,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { LaborOrigin, Origin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TakeoffContentService } from './takeoff-content.service';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ContentProviderFactory } from './content-provider.factory';

describe('TakeoffContentService', () => {

  let estimateTakeoffFacade: EstimateTakeoffFacade;
  let drawingsApi: DrawingsApi;
  let estimatesApi: EstimatesApi;
  let contentProviderFactory: ContentProviderFactory;

  beforeEach(() => {
    drawingsApi = MockService(DrawingsApi, {
      selectedDrawing$: of(undefined),
    });
    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId$: of(undefined),
    });
    contentProviderFactory = MockService(ContentProviderFactory, {
      contentProviders$: of(),
    });
    estimateTakeoffFacade = MockService(EstimateTakeoffFacade, {
      setSelectedLineItem: jest.fn(),
      setAvailableLineItemSizes: jest.fn()
    });

    TestBed.configureTestingModule({
      providers: [
        TakeoffContentService,
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacade },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: ContentProviderFactory, useValue: contentProviderFactory },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffContentService);
    expect(subject).toBeTruthy();
  });

  describe('prepareContentForTakeoff', () => {
    it('should lookup details for Topaz NA Electrical items from the Topaz Component provider', () => {
      const expectedProvider = {
        providerKey: Catalog.TopazComponent,
        getContentDetails: jest.fn().mockReturnValue(of({})),
      };
      contentProviderFactory.contentProviders$ = of(<any>[
        expectedProvider,
        { providerKey: 'provider-b', getContentDetails: jest.fn().mockReturnValue(of({})) },
      ]);
      const subject = TestBed.inject(TakeoffContentService);
      subject.prepareContentForTakeoff('item-id', Catalog.TopazNaElectrical);

      expect(expectedProvider.getContentDetails).toHaveBeenCalledWith('item-id');
    });

    it('should lookup item details for the specified item from the correct provider', () => {
      const expectedProvider = {
        providerKey: Catalog.Custom,
        getContentDetails: jest.fn().mockReturnValue(of({})),
      };
      contentProviderFactory.contentProviders$ = of(<any>[
        expectedProvider,
        { providerKey: 'provider-b', getContentDetails: jest.fn().mockReturnValue(of({})) },
      ]);
      const subject = TestBed.inject(TakeoffContentService);
      subject.prepareContentForTakeoff('item-id', Catalog.Custom);

      expect(expectedProvider.getContentDetails).toHaveBeenCalledWith('item-id');
    });

    describe('Drawing details', () => {
      it('should set the active drawing-id on the item prepared for takeoff and any children', () => {
        contentProviderFactory.contentProviders$ = of(<any>[
          {
            providerKey: Catalog.Custom,
            getContentDetails() {
              return of({
                children: [{}],
              });
            },
          },
        ]);
        drawingsApi.selectedDrawing$ = of(<any>{ id: 'active-drawing-id' });

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', Catalog.Custom);

        expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
          expect.objectContaining({
            drawingId: 'active-drawing-id',
            children: [expect.objectContaining({ drawingId: 'active-drawing-id' })],
          })
        );
      });

      it('should set the active estimate-id on the item prepared for takeoff and any children when no active drawing exists', () => {
        contentProviderFactory.contentProviders$ = of(<any>[
          {
            providerKey: Catalog.Custom,
            getContentDetails() {
              return of({
                children: [{}],
              });
            },
          },
        ]);
        drawingsApi.selectedDrawing$ = of(undefined);
        estimatesApi.selectedEstimateId$ = of('selected-estimate-id');

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', Catalog.Custom);

        expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
          expect.objectContaining({
            drawingId: 'selected-estimate-id',
            children: [expect.objectContaining({ drawingId: 'selected-estimate-id' })],
          })
        );
      });
    });

    describe('Sizes', () => {
      it('should set the available sizes for the content item prepared for takeoff', () => {
        contentProviderFactory.contentProviders$ = of(<any>[
          {
            providerKey: Catalog.Custom,
            getContentDetails() {
              return of({
                availableSizes: [{ size: 'size-a' } as ContentItemSize, { size: 'size-b' } as ContentItemSize],
              });
            },
          },
        ]);

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', Catalog.Custom);

        expect(estimateTakeoffFacade.setAvailableLineItemSizes).toHaveBeenCalledWith([
          { size: 'size-a' } as ContentItemSize,
          { size: 'size-b' } as ContentItemSize,
        ]);
      });

      it('should initalize the available sizes to be empty when the content item has no size information', () => {
        contentProviderFactory.contentProviders$ = of(<any>[
          {
            providerKey: Catalog.Custom,
            getContentDetails() {
              return of({
                availableSizes: undefined,
              });
            },
          },
        ]);

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', Catalog.Custom);

        expect(estimateTakeoffFacade.setAvailableLineItemSizes).toHaveBeenCalledWith([]);
      });
    });

    describe('Content mapping', () => {
      const getMockContentItem = () => {
        return {
          assemblyType: AssemblyType.Count,
          itemId: 'item-id',
          itemDescription: 'item-description',
          catalog: Catalog.Topaz,
          discountMultiplier: 0.5,
          itemType: 'item-type',
          installationType: 'item-installation-type',
          material: 'material',
          color: 'color',
          finish: 'finish',
          laborHours: 0.03,
          laborValues: {
            [LaborUnits.NECANormal]: 5.0,
            [LaborUnits.NECADifficult]: 6.0,
            [LaborUnits.NECAVeryDifficult]: 7.0,
          },
          manufacturerName: 'item-manufacturer',
          catalogNumber: 'item-catalog-number',
          materialName: 'item-material',
          measureType: ItemMeasureType.Count,
          priceQuantity: 100,
          laborQuantity: 10,
          quantity: 1,
          size: 'item-size',
          sizes: [],
          unitPrice: 3,
          netPrice: 1.5,
          priceOrigin: PriceOrigin.CompanyDiscounted,
          children: [],
          assemblyItemFrequency: 1,
          laborOrigin: LaborOrigin.CompanyDefined,
          laborType: LaborUnits.TrimbleLabor,
          itemProps: {
            upc: 'item-upc',
            tsi: 'item-tsi',
          }
        } as ContentItem;
      };

      describe('Split Price and Labor', () => {
        it('should map the content item details', () => {
          contentProviderFactory.contentProviders$ = of([
            {
              providerKey: Catalog.Custom,
              getContentDetails() {
                return of(getMockContentItem());
              },
            },
          ]);

          const subject = TestBed.inject(TakeoffContentService);
          subject.prepareContentForTakeoff('item-id', Catalog.Custom);

          expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
            expect.objectContaining({
              catalog: Catalog.Topaz,
              catalogNumber: 'item-catalog-number',
              componentProperties: {
                installationType: 'item-installation-type',
                material: 'material',
                color: 'color',
                finish: 'finish',
                upc: 'item-upc',
                tsi: 'item-tsi',
              },
              itemDescription: 'item-description',
              itemId: 'item-id',
              itemType: 'item-type',
              labor: 0.03,
              laborValues: {
                [LaborUnits.NECANormal]: 5.0,
                [LaborUnits.NECADifficult]: 6.0,
                [LaborUnits.NECAVeryDifficult]: 7.0,
              },
              manufacturer: 'item-manufacturer',
              material: 'item-material',
              measureType: ItemMeasureType.Count,
              origin: Origin.Manual,
              quantity: 1,
              unitPrice: 3,
              netPrice: 1.5,
              sizeString: 'item-size',
              isAssembly: false,
              assemblyProperties: {
                itemFrequency: getMockContentItem().assemblyItemFrequency,
                itemQuantity: 1,
              },
              priceOrigin: PriceOrigin.CompanyDiscounted,
              discountMultiplier: 0.5,
              laborOrigin: LaborOrigin.CompanyDefined,
              laborType: LaborUnits.TrimbleLabor,
            })
          );
        });

        it('should map assembly content details', () => {
          contentProviderFactory.contentProviders$ = of([
            {
              providerKey: Catalog.Custom,
              getContentDetails() {
                return of({
                  ...getMockContentItem(),
                  quantity: 0,
                  catalog: Catalog.Assemblies,
                  children: [{ ...getMockContentItem(), assemblyItemCalculationBase: CalculationBaseType.Length  }],
                });
              },
            },
          ]);

          const subject = TestBed.inject(TakeoffContentService);
          subject.prepareContentForTakeoff('item-id', Catalog.Custom);

          expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
            expect.objectContaining({
              quantity: undefined, // 0 quantity for asemblies is not allowed.
              isAssembly: true,
              children: expect.arrayContaining([
                expect.objectContaining({
                  catalog: Catalog.Topaz,
                  catalogNumber: 'item-catalog-number',
                  itemDescription: 'item-description',
                  itemId: 'item-id',
                  itemType: 'item-type',
                  labor: 0.03,
                  laborValues: {
                    [LaborUnits.NECANormal]: 5.0,
                    [LaborUnits.NECADifficult]: 6.0,
                    [LaborUnits.NECAVeryDifficult]: 7.0,
                  },
                  manufacturer: 'item-manufacturer',
                  material: 'item-material',
                  measureType: ItemMeasureType.Count,
                  quantity: 1,
                  unitPrice: 3,
                  netPrice: 1.5,
                  sizeString: 'item-size',
                  isAssembly: false,
                  assemblyProperties: {
                    itemFrequency: getMockContentItem().assemblyItemFrequency,
                    itemQuantity: 1,
                    calculationBase: CalculationBaseType.Length,
                  },
                  priceOrigin: PriceOrigin.CompanyDiscounted,
                  discountMultiplier: 0.5,
                  laborOrigin: LaborOrigin.CompanyDefined,
                  laborType: LaborUnits.TrimbleLabor,
                }),
              ]),
            })
          );
        });

        it('should default price and labor quantities to 1 if not provided', () => {
          const mockContent = getMockContentItem();
          mockContent.priceQuantity = 0;
          mockContent.laborQuantity = 0;

          contentProviderFactory.contentProviders$ = of(<any>[
            {
              providerKey: Catalog.Custom,
              getContentDetails() {
                return of(mockContent);
              },
            },
          ]);

          const subject = TestBed.inject(TakeoffContentService);
          subject.prepareContentForTakeoff('item-id', Catalog.Custom);

          expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
            expect.objectContaining({
              priceQuantity: 1,
              laborQuantity: 1,
            })
          );
        });
      });

      it('should map default estimate line item values', () => {
        contentProviderFactory.contentProviders$ = of([
          {
            providerKey: Catalog.Custom,
            getContentDetails() {
              return of(getMockContentItem());
            },
          },
        ]);

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', Catalog.Custom);

        expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
          expect.objectContaining({
            id: expect.any(String),
            sizes: [],
            wbsMetadata: undefined,
            isAssembly: false,
            laborTotal: 0,
            priceTotal: 0,
          })
        );
      });

      [null, undefined].forEach((discountMultiplier) => {
        it('should put discount multiplier to 1 when was not set in content provider', () => {
          const mockContent = {
            ...getMockContentItem(),
            discountMultiplier,
          };
          contentProviderFactory.contentProviders$ = of([
            {
              providerKey: Catalog.Custom,
              getContentDetails() {
                return of(mockContent);
              },
            },
          ]);

          const subject = TestBed.inject(TakeoffContentService);
          subject.prepareContentForTakeoff('item-id', Catalog.Custom);

          expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
            expect.objectContaining({
              id: expect.any(String),
              sizes: [],
              wbsMetadata: undefined,
              isAssembly: false,
              laborTotal: 0,
              priceTotal: 0,
              discountMultiplier: 1,
            })
          );
        });
      });

      [
        {
          availableSizes: [
            {
              size: '1',
            },
            {
              size: '2',
            },
          ],
        },
        { availableSizes: [] },
      ].forEach((testcase) => {
        it('should map sizes content details', () => {
          contentProviderFactory.contentProviders$ = of(<any>[
            {
              providerKey: Catalog.Custom,
              getContentDetails() {
                return of({
                  ...getMockContentItem(),
                  availableSizes: testcase.availableSizes,
                });
              },
            },
          ]);

          const subject = TestBed.inject(TakeoffContentService);
          subject.prepareContentForTakeoff('item-id', Catalog.Custom);

          expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
            expect.objectContaining({
              sizes: testcase.availableSizes.map((availableSize) => availableSize.size),
            })
          );
        });
      });
    });
  });

  describe('prepareContentForTakeoff', () => {
    [
      {
        firstChildMeasureType: ItemMeasureType.Count,
        secondChildMeasureType: ItemMeasureType.Count,
        expectedAssemblyType: AssemblyType.Count,
      },
      {
        firstChildMeasureType: ItemMeasureType.Length,
        secondChildMeasureType: ItemMeasureType.Length,
        expectedAssemblyType: AssemblyType.Length,
      },
      {
        firstChildMeasureType: ItemMeasureType.Count,
        secondChildMeasureType: ItemMeasureType.Length,
        expectedAssemblyType: AssemblyType.LengthAndCount,
      },
    ].forEach((testcase) => {
      it('should set the assemblyType based on children measureType', () => {
        contentProviderFactory.contentProviders$ = of(<any>[
          {
            providerKey: Catalog.Custom,
            getContentDetails() {
              return of({
                children: [
                  {
                    measureType: testcase.firstChildMeasureType,
                  },
                  {
                    measureType: testcase.secondChildMeasureType,
                  },
                ],
              });
            },
          },
        ]);
        drawingsApi.selectedDrawing$ = of(<any>{ id: 'active-drawing-id' });

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', Catalog.Custom);

        expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
          expect.objectContaining({
            drawingId: 'active-drawing-id',
            assemblyType: testcase.expectedAssemblyType,
          })
        );
      });
    });

    it('should set the assemblyType to null when estimateLineItem.children is null', () => {
      contentProviderFactory.contentProviders$ = of(<any>[
        {
          providerKey: Catalog.Custom,
          getContentDetails() {
            return of({
              children: null,
            });
          },
        },
      ]);
      drawingsApi.selectedDrawing$ = of(<any>{ id: 'active-drawing-id' });

      const subject = TestBed.inject(TakeoffContentService);
      subject.prepareContentForTakeoff('item-id', Catalog.Custom);

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
        expect.objectContaining({
          drawingId: 'active-drawing-id',
          assemblyType: null,
        })
      );
    });

    it('should set the assemblyType to estimateLineItem.assemblyType when it exists', () => {
      contentProviderFactory.contentProviders$ = of(<any>[
        {
          providerKey: Catalog.Custom,
          getContentDetails() {
            return of({
              assemblyType: AssemblyType.Count,
              children: [
                { id: 'child-1' },
                { id: 'child-2' },
              ],
            });
          },
        },
      ]);
      drawingsApi.selectedDrawing$ = of(<any>{ id: 'active-drawing-id' });

      const subject = TestBed.inject(TakeoffContentService);
      subject.prepareContentForTakeoff('item-id', Catalog.Custom);

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
        expect.objectContaining({
          drawingId: 'active-drawing-id',
          assemblyType: AssemblyType.Count,
        })
      );
    });
  });
});
