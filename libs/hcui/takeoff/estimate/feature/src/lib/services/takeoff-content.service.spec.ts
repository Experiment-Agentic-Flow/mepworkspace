import { TestBed } from '@angular/core/testing';
import { StateService } from '../application-services/state.service';
import { TakeoffContentService } from './takeoff-content.service';
import { MockService } from 'ng-mocks';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { AssemblyType, Catalog, ContentItemSize, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {  of } from 'rxjs';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TRANSLOCO_CONFIG, TRANSLOCO_LOADER } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';

describe('TakeoffContentService', () => {
  beforeEach(() => {
    const stateServiceStub: StateService = MockService(StateService, {
      selectedEstimateId$: of(undefined),
      selectedDrawing$: of(undefined),
    });
    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade);

    const translocoServiceStub: TranslocoService = <any>{
      translate(item) {
        return item;
      },
    };

    const mepToastServiceStub = MockService(MepToastService);

    TestBed.configureTestingModule({
      providers: [
        TakeoffContentService,
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepToastService, useFactory:() => mepToastServiceStub },
        {
          provide: TRANSLOCO_LOADER,
          useFactory: () => {
            return {
              getTranslation() {
                return of();
              },
            };
          },
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffContentService);
    expect(subject).toBeTruthy();
  });

  describe('prepareContentForTakeoff', () => {
    it('should lookup details for Topaz NA Electrical items from the Topaz Component provider', () => {
      const stateService = TestBed.inject(StateService);
      const expectedProvider = {
        providerKey: Catalog.TopazComponent,
        getContentDetails: jasmine.createSpy().and.returnValue(of({})),
      };
      stateService.contentProviders$ = of(<any>[
        expectedProvider,
        { providerKey: 'provider-b', getContentDetails: jasmine.createSpy().and.returnValue(of({})) },
      ]);
      const subject = TestBed.inject(TakeoffContentService);
      subject.prepareContentForTakeoff('item-id', Catalog.TopazNaElectrical);

      expect(expectedProvider.getContentDetails).toHaveBeenCalledWith('item-id');
    });

    it('should lookup item details for the specified item from the correct provider', () => {
      const stateService = TestBed.inject(StateService);
      const expectedProvider = {
        providerKey: Catalog.Custom,
        getContentDetails: jasmine.createSpy().and.returnValue(of({})),
      };
      stateService.contentProviders$ = of(<any>[
        expectedProvider,
        { providerKey: 'provider-b', getContentDetails: jasmine.createSpy().and.returnValue(of({})) },
      ]);
      const subject = TestBed.inject(TakeoffContentService);
      subject.prepareContentForTakeoff('item-id', Catalog.Custom);

      expect(expectedProvider.getContentDetails).toHaveBeenCalledWith('item-id');
    });

    it('should show red toast in user language when there is not a provider for a specified item',()=>{
      const stateService = TestBed.inject(StateService);
      const toastService = TestBed.inject(MepToastService);
      const toastServiceSpy = spyOn(toastService,'error');
      const transolocoService = TestBed.inject(TranslocoService);
      const transolocoServiceSpy = spyOn(transolocoService,'translate');
      const expectedProvider = {
        providerKey: Catalog.Custom,
        getContentDetails: jasmine.createSpy().and.returnValue(of({})),
      };
      stateService.contentProviders$ = of(<any>[
        expectedProvider,
        { providerKey: 'provider-b', getContentDetails: jasmine.createSpy().and.returnValue(of({})) },
      ]);
      const subject = TestBed.inject(TakeoffContentService);
      subject.prepareContentForTakeoff('item-id', Catalog.Luckins);

      expect(expectedProvider.getContentDetails).not.toHaveBeenCalled();
      expect(toastServiceSpy).toHaveBeenCalled();
      expect(transolocoServiceSpy).toHaveBeenCalledWith('estimateTakeoffFeature.addItem.takeoffFavoritesLuckinsError');
    });

    describe('Drawing details', () => {
      it('should set the active drawing-id on the item prepared for takeoff and any children', () => {
        const stateService = TestBed.inject(StateService);
        stateService.contentProviders$ = of(<any>[
          {
            providerKey: Catalog.Custom,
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
        subject.prepareContentForTakeoff('item-id', Catalog.Custom);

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
            providerKey: Catalog.Custom,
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
        subject.prepareContentForTakeoff('item-id', Catalog.Custom);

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
            providerKey: Catalog.Custom,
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
        subject.prepareContentForTakeoff('item-id', Catalog.Custom);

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
            providerKey: Catalog.Custom,
            getContentDetails() {
              return of({
                availableSizes: [{ size: 'size-a' } as ContentItemSize, { size: 'size-b' } as ContentItemSize],
              });
            },
          },
        ]);
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.setAvailableLineItemSizes = jasmine.createSpy('setAvailableLineItemSizes');

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', Catalog.Custom);

        expect(estimateTakeoffFacade.setAvailableLineItemSizes).toHaveBeenCalledWith([
          { size: 'size-a' } as ContentItemSize,
          { size: 'size-b' } as ContentItemSize,
        ]);
      });

      it('should initalize the available sizes to be empty when the content item has no size information', () => {
        const stateService = TestBed.inject(StateService);
        stateService.contentProviders$ = of(<any>[
          {
            providerKey: Catalog.Custom,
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
          discountMultiplier: 1,
          itemType: 'item-type',
          laborHours: 0.03,
          manufacturerName: 'item-manufacturer',
          catalogNumber: 'item-catalog-number',
          materialName: 'item-material',
          measureType: ItemMeasureType.Count,
          priceQuantity: 100,
          laborQuantity: 10,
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

          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

          const stateService = TestBed.inject(StateService);
          stateService.contentProviders$ = of(<any>[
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
              quantity: 1,
              unitPrice: 3,
              sizeString: 'item-size',
              isAssembly: false,
              assemblyItemFrequency: getMockContentItem().assemblyItemFrequency,
            })
          );
        });

        it('should map assembly content details', () => {
          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

          const stateService = TestBed.inject(StateService);
          stateService.contentProviders$ = of(<any>[
            {
              providerKey: Catalog.Custom,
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
          subject.prepareContentForTakeoff('item-id', Catalog.Custom);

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
          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

          const mockContent = getMockContentItem();
          mockContent.priceQuantity = 0;
          mockContent.laborQuantity = 0;

          const stateService = TestBed.inject(StateService);
          stateService.contentProviders$ = of(<any>[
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
            jasmine.objectContaining<EstimateLineItem>({
              priceQuantity: 1,
              laborQuantity: 1,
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
            providerKey: Catalog.Custom,
            getContentDetails() {
              return of(getMockContentItem());
            },
          },
        ]);

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', Catalog.Custom);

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
        stateService.selectedDrawing$ = of(<any>{ id: 'active-drawing-id' });

        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');

        const subject = TestBed.inject(TakeoffContentService);
        subject.prepareContentForTakeoff('item-id', Catalog.Custom);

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
          providerKey: Catalog.Custom,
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
      subject.prepareContentForTakeoff('item-id', Catalog.Custom);

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          drawingId: 'active-drawing-id',
          assemblyType: null,
        })
      );
    });
  });
});
