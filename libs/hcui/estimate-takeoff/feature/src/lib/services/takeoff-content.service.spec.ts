import { TestBed } from '@angular/core/testing';
import { StateService } from '../application-services/state.service';
import { TakeoffContentService } from './takeoff-content.service';
import { MockService } from 'ng-mocks';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { AssemblyType, Catalog, ContentItemSize, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { BehaviorSubject, of } from 'rxjs';
import { EstimateLineItem, Origin } from '@hcworkspace/hcui/estimate-takeoff/model';

describe('TakeoffContentService', () => {
  let splitPriceAndLaborUnitEnabledSubject: BehaviorSubject<boolean>;
  beforeEach(() => {
    splitPriceAndLaborUnitEnabledSubject = new BehaviorSubject(false);
    const stateServiceStub: StateService = MockService(StateService, {
      selectedEstimateId$: of(undefined),
      selectedDrawing$: of(undefined),
      splitPriceAndLaborUnitEnabled$: splitPriceAndLaborUnitEnabledSubject.asObservable(),
    });
    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade);

    TestBed.configureTestingModule({
      providers: [
        TakeoffContentService,
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffContentService);
    expect(subject).toBeTruthy();
  });

  describe('prepareContentForTakeoff', () => {
    it('should lookup item details for the specified item from the correct provider', () => {
      const stateService = TestBed.inject(StateService);
      const expectedProvider = {
        providerKey: 'provider-a',
        getContentDetails: jasmine.createSpy().and.returnValue(of({})),
      };
      stateService.contentProviders$ = of(<any>[
        expectedProvider,
        { providerKey: 'provider-b', getContentDetails: jasmine.createSpy().and.returnValue(of({})) },
      ]);
      const subject = TestBed.inject(TakeoffContentService);
      subject.prepareContentForTakeoff('item-id', 'provider-a');

      expect(expectedProvider.getContentDetails).toHaveBeenCalledWith('item-id');
    });

    describe('Drawing details', () => {
      it('should set the active drawing-id on the item prepared for takeoff and any children', () => {
        const stateService = TestBed.inject(StateService);
        stateService.contentProviders$ = of(<any>[
          {
            providerKey: 'provider-key',
            getContentDetails() {
              return of({
                children: [{}],
              });
            },
          },
        ]);
        stateService.selectedDrawing$ = of(<any>{ id: 'active-drawing-id' });

        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', 'provider-key');

        expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
          jasmine.objectContaining({
            drawingId: 'active-drawing-id',
            children: [jasmine.objectContaining({ drawingId: 'active-drawing-id' })],
          })
        );
      });

      it('should set the active drawing-name on the item prepared for takeoff and any children', () => {
        const stateService = TestBed.inject(StateService);
        stateService.contentProviders$ = of(<any>[
          {
            providerKey: 'provider-key',
            getContentDetails() {
              return of({
                children: [{}],
              });
            },
          },
        ]);
        stateService.selectedDrawing$ = of(<any>{ name: 'active-drawing-name' });

        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', 'provider-key');

        expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
          jasmine.objectContaining({
            drawingName: 'active-drawing-name',
            children: [jasmine.objectContaining({ drawingName: 'active-drawing-name' })],
          })
        );
      });

      it('should set the active estimate-id on the item prepared for takeoff and any children when no active drawing exists', () => {
        const stateService = TestBed.inject(StateService);
        stateService.contentProviders$ = of(<any>[
          {
            providerKey: 'provider-key',
            getContentDetails() {
              return of({
                children: [{}],
              });
            },
          },
        ]);
        stateService.selectedDrawing$ = of(undefined);
        stateService.selectedEstimateId$ = of('selected-estimate-id');

        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', 'provider-key');

        expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
          jasmine.objectContaining({
            drawingId: 'selected-estimate-id',
            children: [jasmine.objectContaining({ drawingId: 'selected-estimate-id' })],
          })
        );
      });
    });

    describe('Sizes', () => {
      it('should set the available sizes for the content item prepared for takeoff', () => {
        const stateService = TestBed.inject(StateService);
        stateService.contentProviders$ = of(<any>[
          {
            providerKey: 'provider-key',
            getContentDetails() {
              return of({
                availableSizes: [
                  { size: 'size-a' } as ContentItemSize,
                  { size: 'size-b' } as ContentItemSize,
                ],
              });
            },
          },
        ]);
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.setAvailableLineItemSizes = jasmine.createSpy('setAvailableLineItemSizes');

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', 'provider-key');

        expect(estimateTakeoffFacade.setAvailableLineItemSizes).toHaveBeenCalledWith([
          { size: 'size-a' } as ContentItemSize,
          { size: 'size-b' } as ContentItemSize,
        ]);
      });

      it('should initalize the available sizes to be empty when the content item has no size information', () => {
        const stateService = TestBed.inject(StateService);
        stateService.contentProviders$ = of(<any>[
          {
            providerKey: 'provider-key',
            getContentDetails() {
              return of({
                availableSizes: undefined,
              });
            },
          },
        ]);
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.setAvailableLineItemSizes = jasmine.createSpy('setAvailableLineItemSizes');

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', 'provider-key');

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
          discountMultiplier: 1,
          itemType: 'item-type',
          laborHours: 0.03,
          manufacturerName: 'item-manufacturer',
          catalogNumber: 'item-catalog-number',
          materialName: 'item-material',
          measureType: ItemMeasureType.Count,
          priceQuantity: 100,
          laborQuantity: 10,
          priceLaborUnit: 1,
          priceLaborUnitMeasure: 'item-price-labor-unit-measure',
          quantity: 1,
          size: 'item-size',
          sizes: [],
          unitPrice: 3,
          children: [],
          assemblyItemFrequency: 1,
        };
      };

      describe('Split Price and Labor', () => {
        it('should map the content item details', () => {
          splitPriceAndLaborUnitEnabledSubject.next(true);

          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

          const stateService = TestBed.inject(StateService);
          stateService.contentProviders$ = of(<any>[
            {
              providerKey: 'provider-key',
              getContentDetails() {
                return of(getMockContentItem());
              },
            },
          ]);

          const subject = TestBed.inject(TakeoffContentService);
          subject.prepareContentForTakeoff('item-id', 'provider-key');

          expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
            jasmine.objectContaining<EstimateLineItem>({
              catalog: Catalog.Topaz,
              catalogNumber: 'item-catalog-number',
              itemDescription: 'item-description',
              itemId: 'item-id',
              itemType: 'item-type',
              labor: 0.03,
              manufacturer: 'item-manufacturer',
              material: 'item-material',
              measureType: ItemMeasureType.Count,
              origin: Origin.Manual,
              priceLaborUnit: 0,
              priceLaborUnitDisplayValue: '',
              quantity: 1,
              unitPrice: 3,
              sizeString: 'item-size',
              isAssembly: false,
              assemblyItemFrequency: getMockContentItem().assemblyItemFrequency,
            })
          );
        });

        it('should map assembly content details', () => {
          splitPriceAndLaborUnitEnabledSubject.next(true);
          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

          const stateService = TestBed.inject(StateService);
          stateService.contentProviders$ = of(<any>[
            {
              providerKey: 'provider-key',
              getContentDetails() {
                return of({
                  ...getMockContentItem(),
                  quantity: 0,
                  catalog: Catalog.Assemblies,
                  children: [{ ...getMockContentItem() }],
                });
              },
            },
          ]);

          const subject = TestBed.inject(TakeoffContentService);
          subject.prepareContentForTakeoff('item-id', 'provider-key');

          expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
            jasmine.objectContaining({
              quantity: undefined, // 0 quantity for asemblies is not allowed.
              isAssembly: true,
              children: jasmine.arrayContaining([
                jasmine.objectContaining({
                  catalog: Catalog.Topaz,
                  catalogNumber: 'item-catalog-number',
                  itemDescription: 'item-description',
                  itemId: 'item-id',
                  itemType: 'item-type',
                  labor: 0.03,
                  manufacturer: 'item-manufacturer',
                  material: 'item-material',
                  measureType: ItemMeasureType.Count,
                  priceLaborUnit: 0,
                  priceLaborUnitDisplayValue: '',
                  quantity: 1,
                  unitPrice: 3,
                  sizeString: 'item-size',
                  isAssembly: false,
                  assemblyItemFrequency: getMockContentItem().assemblyItemFrequency,
                }),
              ]),
            })
          );
        });

        it('should default price and labor quantities to 1 if not provided', () => {
          splitPriceAndLaborUnitEnabledSubject.next(true);
          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

          const mockContent = getMockContentItem();
          mockContent.priceQuantity = 0;
          mockContent.laborQuantity = 0;

          const stateService = TestBed.inject(StateService);
          stateService.contentProviders$ = of(<any>[
            {
              providerKey: 'provider-key',
              getContentDetails() {
                return of(mockContent);
              },
            },
          ]);

          const subject = TestBed.inject(TakeoffContentService);
          subject.prepareContentForTakeoff('item-id', 'provider-key');

          expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
            jasmine.objectContaining<EstimateLineItem>({
              priceQuantity: 1,
              laborQuantity: 1,
            })
          );
        });

        it('should default the combined price and labor to be 0', () => {
          splitPriceAndLaborUnitEnabledSubject.next(true);
          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

          const mockContent = getMockContentItem();
          mockContent.priceLaborUnit = 100;

          const stateService = TestBed.inject(StateService);
          stateService.contentProviders$ = of(<any>[
            {
              providerKey: 'provider-key',
              getContentDetails() {
                return of(mockContent);
              },
            },
          ]);

          const subject = TestBed.inject(TakeoffContentService);
          subject.prepareContentForTakeoff('item-id', 'provider-key');

          expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
            jasmine.objectContaining<EstimateLineItem>({
              priceLaborUnit: 0,
            })
          );
        });

        it('should make the priceLaborUnitDisplayValue empty', () => {
          splitPriceAndLaborUnitEnabledSubject.next(true);
          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

          const stateService = TestBed.inject(StateService);
          stateService.contentProviders$ = of(<any>[
            {
              providerKey: 'provider-key',
              getContentDetails() {
                return of(getMockContentItem());
              },
            },
          ]);

          const subject = TestBed.inject(TakeoffContentService);
          subject.prepareContentForTakeoff('item-id', 'provider-key');

          expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
            jasmine.objectContaining<EstimateLineItem>({
              priceLaborUnitDisplayValue: '',
            })
          );
        });
      });

      describe('Combined Price and Labor', () => {
        it('should map the content item details, with combined price & labor units', () => {
          splitPriceAndLaborUnitEnabledSubject.next(false);

          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

          const stateService = TestBed.inject(StateService);
          stateService.contentProviders$ = of(<any>[
            {
              providerKey: 'provider-key',
              getContentDetails() {
                return of(getMockContentItem());
              },
            },
          ]);

          const subject = TestBed.inject(TakeoffContentService);
          subject.prepareContentForTakeoff('item-id', 'provider-key');

          expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
            jasmine.objectContaining<EstimateLineItem>({
              catalog: Catalog.Topaz,
              catalogNumber: 'item-catalog-number',
              itemDescription: 'item-description',
              itemId: 'item-id',
              itemType: 'item-type',
              labor: 0.03,
              manufacturer: 'item-manufacturer',
              material: 'item-material',
              measureType: ItemMeasureType.Count,
              origin: Origin.Manual,
              priceLaborUnit: 1,
              priceLaborUnitDisplayValue: '1 item-price-labor-unit-measure',
              quantity: 1,
              unitPrice: 3,
              sizeString: 'item-size',
              isAssembly: false,
              assemblyItemFrequency: getMockContentItem().assemblyItemFrequency,
            })
          );
        });

        it('should map assembly content details, with combined price & labor units', () => {
          splitPriceAndLaborUnitEnabledSubject.next(false);
          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

          const stateService = TestBed.inject(StateService);
          stateService.contentProviders$ = of(<any>[
            {
              providerKey: 'provider-key',
              getContentDetails() {
                return of({
                  ...getMockContentItem(),
                  quantity: 0,
                  catalog: Catalog.Assemblies,
                  children: [{ ...getMockContentItem() }],
                });
              },
            },
          ]);

          const subject = TestBed.inject(TakeoffContentService);
          subject.prepareContentForTakeoff('item-id', 'provider-key');

          expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
            jasmine.objectContaining({
              quantity: undefined, // 0 quantity for asemblies is not allowed.
              isAssembly: true,
              children: jasmine.arrayContaining([
                jasmine.objectContaining({
                  catalog: Catalog.Topaz,
                  catalogNumber: 'item-catalog-number',
                  itemDescription: 'item-description',
                  itemId: 'item-id',
                  itemType: 'item-type',
                  labor: 0.03,
                  manufacturer: 'item-manufacturer',
                  material: 'item-material',
                  measureType: ItemMeasureType.Count,
                  priceLaborUnit: 1,
                  priceLaborUnitDisplayValue: '1 item-price-labor-unit-measure',
                  quantity: 1,
                  unitPrice: 3,
                  sizeString: 'item-size',
                  isAssembly: false,
                  assemblyItemFrequency: getMockContentItem().assemblyItemFrequency,
                }),
              ]),
            })
          );
        });

        it('should default price and labor quantities to 0', () => {
          splitPriceAndLaborUnitEnabledSubject.next(false);
          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

          const stateService = TestBed.inject(StateService);
          stateService.contentProviders$ = of(<any>[
            {
              providerKey: 'provider-key',
              getContentDetails() {
                return of({
                  ...getMockContentItem(),
                  priceQuantity: 100,
                  laborQuantity: 10,
                });
              },
            },
          ]);

          const subject = TestBed.inject(TakeoffContentService);
          subject.prepareContentForTakeoff('item-id', 'provider-key');

          expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
            jasmine.objectContaining({
              priceQuantity: 0,
              laborQuantity: 0,
            })
          );
        });
      });

      it('should map default estimate line item values', () => {
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

        const stateService = TestBed.inject(StateService);
        stateService.contentProviders$ = of(<any>[
          {
            providerKey: 'provider-key',
            getContentDetails() {
              return of(getMockContentItem());
            },
          },
        ]);

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', 'provider-key');

        expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
          jasmine.objectContaining({
            id: jasmine.any(String),
            discountMultiplier: 1,
            sizes: [],
            wbsMetadata: undefined,
            isAssembly: false,
            laborTotal: 0,
            netPrice: 0,
            priceTotal: 0,
          })
        );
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
          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

          const stateService = TestBed.inject(StateService);
          stateService.contentProviders$ = of(<any>[
            {
              providerKey: 'provider-key',
              getContentDetails() {
                return of({
                  ...getMockContentItem(),
                  availableSizes: testcase.availableSizes,
                });
              },
            },
          ]);

          const subject = TestBed.inject(TakeoffContentService);
          subject.prepareContentForTakeoff('item-id', 'provider-key');

          expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
            jasmine.objectContaining({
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
        const stateService = TestBed.inject(StateService);
        stateService.contentProviders$ = of(<any>[
          {
            providerKey: 'provider-key',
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
        stateService.selectedDrawing$ = of(<any>{ id: 'active-drawing-id' });

        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', 'provider-key');

        expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
          jasmine.objectContaining({
            drawingId: 'active-drawing-id',
            assemblyType: testcase.expectedAssemblyType,
          })
        );
      });
    });

    it('should set the assemblyType to null when estimateLineItem.children is null', () => {
      const stateService = TestBed.inject(StateService);
      stateService.contentProviders$ = of(<any>[
        {
          providerKey: 'provider-key',
          getContentDetails() {
            return of({
              children: null,
            });
          },
        },
      ]);
      stateService.selectedDrawing$ = of(<any>{ id: 'active-drawing-id' });

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

      const subject = TestBed.inject(TakeoffContentService);
      subject.prepareContentForTakeoff('item-id', 'provider-key');

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          drawingId: 'active-drawing-id',
          assemblyType: null,
        })
      );
    });
  });
});
