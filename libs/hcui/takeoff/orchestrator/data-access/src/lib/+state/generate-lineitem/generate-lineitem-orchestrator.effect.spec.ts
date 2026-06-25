import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateLineItemMapperService } from '@hcworkspace/hcui/takeoff/orchestrator/util';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { AnnotationGroup, TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import * as EstimateTakeoffAction from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { EstimateLineItemMapper } from '@hcworkspace/takeoff/estimate/util';
import {
  TakeoffOrchestratorAction,
  TakeoffOrchestratorDataAccessStateServiceInterface,
  TakeoffOrchestratorFacade,
  TakeoffWbsBuilderService,
} from '@hcworkspace/takeoff/orchestrator/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, ReplaySubject, of } from 'rxjs';
import { GenerateLineItemOrchestratorEffects } from './generate-lineitem-orchestrator.effect';
import {
  createMockActiveTakeoff,
  createMockAnnotationGroup,
  createMockDrawing,
  createMockMappedLineItem,
  createMockWbsNodes,
  createPartialLineItem,
} from './test-fixtures';

describe('GenerateLineItemOrchestratorEffects', () => {
  let actions$: ReplaySubject<Action>;
  let annotationGroups: TakeoffAnnotationGroup[];
  let annotationGroupsSignal: ReturnType<typeof signal<TakeoffAnnotationGroup[]>>;
  let activeTakeoff: any;
  const estimateId = 'est_1234';
  let hcuiWbsApi: HcuiWbsApi;
  let coreTakeoffApi: CoreTakeoffApi;
  let automaticFittingsFacade: AutomaticFittingsFacade;
  let stateService: TakeoffOrchestratorDataAccessStateServiceInterface;
  let takeoffWbsBuilderService: TakeoffWbsBuilderService;
  let estimateLineItemMapperService: EstimateLineItemMapperService;
  let estimateLineItemMapper: EstimateLineItemMapper;
  let takeoffOrchestratorFacade: TakeoffOrchestratorFacade;
  let effect: GenerateLineItemOrchestratorEffects;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    annotationGroups = [createMockAnnotationGroup()];
    annotationGroupsSignal = signal([]);

    takeoffWbsBuilderService = MockService(TakeoffWbsBuilderService, {
      setWbsPropertiesForLineItem: jest.fn(),
    });

    stateService = {
      selectedEstimateId$: of(estimateId),
      selectedDrawing$: of(createMockDrawing()),
      annotationGroups$: of([]),
    };

    activeTakeoff = createMockActiveTakeoff();
    coreTakeoffApi = {
      activeTakeoff$: of(activeTakeoff),
    } as any;

    automaticFittingsFacade = {
      isFittingGenerationEnabled$: of(false),
      fittingsSolutions$: of([]),
    } as any;

    hcuiWbsApi = MockService(HcuiWbsApi, {
      suggestedTags: signal<WbsNodeExtended[]>([]),
    });

    takeoffOrchestratorFacade = {
      takeoffAnnotationGroups: annotationGroupsSignal,
    } as any;

    estimateLineItemMapperService = {
      mapToEstimateLineItem: jest
        .fn()
        .mockImplementation((takeoff, drawing, estimateId, estimateLineItem) =>
          createMockMappedLineItem(takeoff, drawing, estimateId, estimateLineItem)
        ),
    } as any;

    estimateLineItemMapper = MockService(EstimateLineItemMapper, {
      mapToNewAssemblyComponent: jest.fn((lineItem: EstimateLineItem) => lineItem as any),
      mapToNewAssemblyHeader: jest.fn((lineItem: EstimateLineItem) => ({
        annotationGroupId: lineItem.annotationGroupId,
        assemblyCategory: lineItem.assemblyCategory,
        assemblyType: lineItem.assemblyType,
        assemblyCount: lineItem.assemblyCount ?? 0,
        assemblyLength: lineItem.assemblyLength ?? 0,
        catalog: lineItem.catalog,
        description: lineItem.itemDescription,
        drawingId: lineItem.drawingId,
        id: lineItem.id,
        itemId: lineItem.itemId,
        workBreakdown1: lineItem.workBreakdown1,
        workBreakdown2: lineItem.workBreakdown2,
        workBreakdown3: lineItem.workBreakdown3,
        workBreakdown4: lineItem.workBreakdown4,
        workBreakdown5: lineItem.workBreakdown5,
        workBreakdown6: lineItem.workBreakdown6,
        wbsMetadata: lineItem.wbsMetadata,
      })),
    });

    TestBed.configureTestingModule({
      providers: [
        GenerateLineItemOrchestratorEffects,
        { provide: CoreTakeoffApi, useValue: coreTakeoffApi },
        { provide: AutomaticFittingsFacade, useValue: automaticFittingsFacade },
        { provide: TakeoffWbsBuilderService, useValue: takeoffWbsBuilderService },
        { provide: TakeoffOrchestratorDataAccessStateServiceInterface, useValue: stateService },
        { provide: HcuiWbsApi, useValue: hcuiWbsApi },
        { provide: TakeoffOrchestratorFacade, useValue: takeoffOrchestratorFacade },
        { provide: EstimateLineItemMapperService, useValue: estimateLineItemMapperService },
        { provide: EstimateLineItemMapper, useValue: estimateLineItemMapper },
        provideMockActions(() => actions$),
        provideMockStore({}),
      ],
    });
    effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
  });

  it('should create', () => {
    expect(effect).toBeTruthy();
  });

  describe('generateEstimateLineItem$', () => {
    it('should dispatch the createLineItem action if auto fitting are enabled line item is length based but the length was entered manually and not drawn on the canvas', () => {
      automaticFittingsFacade.isFittingGenerationEnabled$ = of(true);

      const lineItem = createPartialLineItem();
      const mappedLineItem = createMockMappedLineItem(activeTakeoff, createMockDrawing(), estimateId, lineItem);
      (estimateLineItemMapperService.mapToEstimateLineItem as jest.Mock).mockReturnValue(mappedLineItem);

      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: lineItem }));

      expect(emits[0]).toEqual(
        EstimateTakeoffAction.createLineItem({
          item: expect.objectContaining({
            ...mappedLineItem,
            annotationGroupId: undefined,
          }),
        })
      );

      expect(estimateLineItemMapperService.mapToEstimateLineItem).toHaveBeenCalledWith(
        activeTakeoff,
        createMockDrawing(),
        estimateId,
        lineItem
      );
    });

    it('should dispatch the createComponentLineItemsAnnotations action if auto fitting are enabled but line item is count based', () => {
      activeTakeoff.measureType = ItemMeasureType.Count;
      coreTakeoffApi.activeTakeoff$ = of(activeTakeoff);

      automaticFittingsFacade.isFittingGenerationEnabled$ = of(true);
      annotationGroupsSignal.set(annotationGroups);

      const lineItem = createPartialLineItem();
      const mappedLineItem = {
        ...createMockMappedLineItem(activeTakeoff, createMockDrawing(), estimateId, lineItem),
        annotationGroupId:
          'multiPageId' in annotationGroups[0] && annotationGroups[0].multiPageId
            ? annotationGroups[0].multiPageId
            : annotationGroups[0].id,
        annotationProperties: {
          annotationSourceName: 'sourceName' in annotationGroups[0] && annotationGroups[0].sourceName,
        },
      };
      (estimateLineItemMapperService.mapToEstimateLineItem as any).mockReturnValue(mappedLineItem);

      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: lineItem }));

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createComponentLineItemsAnnotations({
          lineItems: [
            expect.objectContaining({
              ...mappedLineItem,
              annotationGroupId:
                'multiPageId' in annotationGroups[0] && annotationGroups[0].multiPageId
                  ? annotationGroups[0].multiPageId
                  : annotationGroups[0].id,
              annotationProperties: {
                annotationSourceName: 'sourceName' in annotationGroups[0] && annotationGroups[0].sourceName,
              },
            }),
          ],
          annotationGroups: annotationGroups,
        })
      );
    });

    it('should dispatch the createAssemblyLineItemAnnotations action if the item is an assembly, auto fittings are enabled and the line item is length based', () => {
      automaticFittingsFacade.isFittingGenerationEnabled$ = of(true);
      annotationGroupsSignal.set(annotationGroups);

      const lineItem = { ...createPartialLineItem(), isAssembly: true };
      const mappedLineItem = createMockMappedLineItem(activeTakeoff, createMockDrawing(), estimateId, lineItem);
      (estimateLineItemMapperService.mapToEstimateLineItem as jest.Mock).mockReturnValue(mappedLineItem);

      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: lineItem }));

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createAssemblyLineItemAnnotations({
          lineItem: expect.objectContaining({
            ...mappedLineItem,
            annotationGroupId:
              'multiPageId' in annotationGroups[0] && annotationGroups[0].multiPageId
                ? annotationGroups[0].multiPageId
                : annotationGroups[0].id,
            annotationProperties: {
              annotationSourceName: 'sourceName' in annotationGroups[0] && annotationGroups[0].sourceName,
            },
          }),
          annotationGroups: annotationGroups,
        })
      );
    });

    it('should dispatch the createComponentLineItemsAnnotations action if auto fittings are not enabled', () => {
      annotationGroupsSignal.set(annotationGroups);

      const lineItem = createPartialLineItem();
      const mappedLineItem = createMockMappedLineItem(activeTakeoff, createMockDrawing(), estimateId, lineItem);
      (estimateLineItemMapperService.mapToEstimateLineItem as jest.Mock).mockReturnValue(mappedLineItem);

      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: lineItem }));

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createComponentLineItemsAnnotations({
          lineItems: [
            expect.objectContaining({
              ...mappedLineItem,
              annotationGroupId:
                'multiPageId' in annotationGroups[0] && annotationGroups[0].multiPageId
                  ? annotationGroups[0].multiPageId
                  : annotationGroups[0].id,
            }),
          ],
          annotationGroups: annotationGroups,
        })
      );
    });

    it('should dispatch the createAssemblyLineItemAnnotations action the item is an assembly, auto fittings are not enabled', () => {
      annotationGroupsSignal.set(annotationGroups);

      const lineItem = { ...createPartialLineItem(), isAssembly: true };
      const mappedLineItem = createMockMappedLineItem(activeTakeoff, createMockDrawing(), estimateId, lineItem);
      (estimateLineItemMapperService.mapToEstimateLineItem as jest.Mock).mockReturnValue(mappedLineItem);

      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: lineItem }));

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createAssemblyLineItemAnnotations({
          lineItem: expect.objectContaining({
            ...mappedLineItem,
            annotationGroupId:
              'multiPageId' in annotationGroups[0] && annotationGroups[0].multiPageId
                ? annotationGroups[0].multiPageId
                : annotationGroups[0].id,
          }),
          annotationGroups: annotationGroups,
        })
      );
    });

    it('should set the estimateLineItem on the annotation group and annotations and dispatch the createLineItemsAnnotations action', () => {
      annotationGroups[0].estimateLineItemId = undefined;
      annotationGroupsSignal.set(annotationGroups);

      const lineItem = createPartialLineItem();
      const mappedLineItem = createMockMappedLineItem(activeTakeoff, createMockDrawing(), estimateId, lineItem);
      (estimateLineItemMapperService.mapToEstimateLineItem as jest.Mock).mockReturnValue(mappedLineItem);

      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: lineItem }));

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createComponentLineItemsAnnotations({
          lineItems: [
            expect.objectContaining({
              ...mappedLineItem,
              annotationGroupId:
                'multiPageId' in annotationGroups[0] && annotationGroups[0].multiPageId
                  ? annotationGroups[0].multiPageId
                  : annotationGroups[0].id,
            }),
          ],
          annotationGroups: [
            expect.objectContaining({
              ...annotationGroups[0],
              estimateLineItemId: activeTakeoff.id,
              annotations: [{ id: annotationGroups[0].annotations[0].id, takeoffId: activeTakeoff.id }],
            }),
          ],
        })
      );
    });

    it('should add wbs data to the line item and child line items if a wbs node was selected', () => {
      const selectedNodes = createMockWbsNodes();
      hcuiWbsApi.suggestedTags = signal<WbsNodeExtended[]>(selectedNodes);
      annotationGroupsSignal.set(annotationGroups);

      const lineItem = createPartialLineItem();
      const mappedLineItem = createMockMappedLineItem(activeTakeoff, createMockDrawing(), estimateId, lineItem);
      (estimateLineItemMapperService.mapToEstimateLineItem as jest.Mock).mockReturnValue(mappedLineItem);

      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: lineItem }));

      expect(takeoffWbsBuilderService.setWbsPropertiesForLineItem).toHaveBeenCalledWith(
        expect.objectContaining({
          ...mappedLineItem,
          annotationGroupId:
            'multiPageId' in annotationGroups[0] && annotationGroups[0].multiPageId
              ? annotationGroups[0].multiPageId
              : annotationGroups[0].id,
        }),
        selectedNodes
      );

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createComponentLineItemsAnnotations({
          lineItems: [
            expect.objectContaining({
              ...mappedLineItem,
              annotationGroupId:
                'multiPageId' in annotationGroups[0] && annotationGroups[0].multiPageId
                  ? annotationGroups[0].multiPageId
                  : annotationGroups[0].id,
            }),
          ],
          annotationGroups: annotationGroups,
        })
      );
    });

    it('should only emit once when the action emits regardless of how many times the observables emit', () => {
      const activeTakeoffBehaviorSubject = new BehaviorSubject(undefined);
      coreTakeoffApi.activeTakeoff$ = activeTakeoffBehaviorSubject.asObservable();

      const selectedDrawingBehaviorSubject = new BehaviorSubject(undefined);
      stateService.selectedDrawing$ = selectedDrawingBehaviorSubject.asObservable();

      const selectedEstimateIdBehaviorSubject = new BehaviorSubject(undefined);
      stateService.selectedEstimateId$ = selectedEstimateIdBehaviorSubject.asObservable();

      const isFittingGenerationEnabledBehaviorSubject = new BehaviorSubject(undefined);
      automaticFittingsFacade.isFittingGenerationEnabled$ = isFittingGenerationEnabledBehaviorSubject.asObservable();

      const featureDevAutomaticFittingsPreviewBehaviorSubject = new BehaviorSubject(undefined);

      const fittingsSolutionsBehaviorSubject = new BehaviorSubject(undefined);
      automaticFittingsFacade.fittingsSolutions$ = fittingsSolutionsBehaviorSubject.asObservable();

      const selectedDrawing = createMockDrawing();

      activeTakeoffBehaviorSubject.next(activeTakeoff);
      selectedDrawingBehaviorSubject.next(selectedDrawing);
      selectedEstimateIdBehaviorSubject.next(estimateId);
      isFittingGenerationEnabledBehaviorSubject.next(false);
      featureDevAutomaticFittingsPreviewBehaviorSubject.next(false);
      fittingsSolutionsBehaviorSubject.next([]);
      annotationGroupsSignal.set(annotationGroups);

      const lineItem = createPartialLineItem();
      const mappedLineItem = createMockMappedLineItem(activeTakeoff, createMockDrawing(), estimateId, lineItem);
      (estimateLineItemMapperService.mapToEstimateLineItem as jest.Mock).mockReturnValue(mappedLineItem);

      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: lineItem }));

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createComponentLineItemsAnnotations({
          lineItems: [
            expect.objectContaining({
              ...mappedLineItem,
              annotationGroupId:
                'multiPageId' in annotationGroups[0] && annotationGroups[0].multiPageId
                  ? annotationGroups[0].multiPageId
                  : annotationGroups[0].id,
            }),
          ],
          annotationGroups: annotationGroups,
        })
      );

      expect(emits.length).toEqual(1);

      activeTakeoffBehaviorSubject.next(activeTakeoff);
      selectedDrawingBehaviorSubject.next(selectedDrawing);
      isFittingGenerationEnabledBehaviorSubject.next(false);
      featureDevAutomaticFittingsPreviewBehaviorSubject.next(false);
      fittingsSolutionsBehaviorSubject.next([]);

      expect(emits.length).toEqual(1);
    });

    it('should set the annotationGroupId to undefined if no annotations in the group and dispatch a createLineItem action if a non assembly item', () => {
      const lineItem = createPartialLineItem();
      const mappedLineItem = createMockMappedLineItem(activeTakeoff, createMockDrawing(), estimateId, lineItem);
      (estimateLineItemMapperService.mapToEstimateLineItem as jest.Mock).mockReturnValue(mappedLineItem);

      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: lineItem }));

      expect(emits[0]).toEqual(
        EstimateTakeoffAction.createLineItem({
          item: expect.objectContaining({
            ...mappedLineItem,
            annotationGroupId: undefined,
          }),
        })
      );
    });

    it('should set the annotationGroupId to undefined if no annotations in the group and dispatch a createAssembly action if an assembly item', () => {
      const childLineItem: Partial<EstimateLineItem> = {
        id: 'child_1',
        itemDescription: 'Child Component',
        catalog: Catalog.Custom,
      };
      const mappedChild = { id: 'child_1', itemDescription: 'Child Component', catalog: Catalog.Custom };
      (estimateLineItemMapper.mapToNewAssemblyComponent as jest.Mock).mockReturnValue(mappedChild);

      const lineItem = createPartialLineItem({ isAssembly: true, children: [childLineItem as EstimateLineItem] });
      const mappedLineItem = createMockMappedLineItem(activeTakeoff, createMockDrawing(), estimateId, lineItem);
      (estimateLineItemMapperService.mapToEstimateLineItem as jest.Mock).mockReturnValue({
        ...mappedLineItem,
        children: lineItem.children,
      });

      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: lineItem }));

      expect(emits[0]).toEqual(
        EstimateTakeoffAction.createAssembly({
          request: {
            estimateId: mappedLineItem.estimateId,
            header: {
              annotationGroupId: undefined,
              assemblyCategory: mappedLineItem.assemblyCategory,
              assemblyType: mappedLineItem.assemblyType,
              assemblyCount: mappedLineItem.assemblyCount ?? 0,
              assemblyLength: mappedLineItem.assemblyLength ?? 0,
              catalog: mappedLineItem.catalog,
              description: mappedLineItem.itemDescription,
              drawingId: mappedLineItem.drawingId,
              id: mappedLineItem.id,
              itemId: mappedLineItem.itemId,
              workBreakdown1: mappedLineItem.workBreakdown1,
              workBreakdown2: mappedLineItem.workBreakdown2,
              workBreakdown3: mappedLineItem.workBreakdown3,
              workBreakdown4: mappedLineItem.workBreakdown4,
              workBreakdown5: mappedLineItem.workBreakdown5,
              workBreakdown6: mappedLineItem.workBreakdown6,
              wbsMetadata: mappedLineItem.wbsMetadata,
            },
            components: [mappedChild],
          },
        })
      );

      expect(estimateLineItemMapper.mapToNewAssemblyComponent).toHaveBeenCalledWith(childLineItem);
    });

    it('should dispatch createComponentLineItemsAnnotations when AF toggle is enabled, AF preview is enabled and has a length based annotation drawn on the canvas', () => {
      const lineItemPipeId = 'pipe_444';
      const drawnAnnotations = [
        { id: '111', takeoffId: lineItemPipeId, type: 'line' }, //pipe
        { id: '222', takeoffId: lineItemPipeId, type: 'circle' }, //bend
        { id: '333', takeoffId: lineItemPipeId, type: 'line' }, //pipe
        { id: '444', takeoffId: lineItemPipeId, type: 'circle' }, //bend
      ] as any;
      annotationGroups[0].annotations = drawnAnnotations;

      const drawingId = createMockDrawing().id;
      const annotationGroupId = annotationGroups[0].id;

      automaticFittingsFacade.isFittingGenerationEnabled$ = of(true);

      const fittingSolution1: Partial<EstimateLineItem> = {
        id: '45x',
        annotationId: drawnAnnotations[1].id,
        annotationGroupId: annotationGroupId,
        drawingId: drawingId,
        isAutomaticFitting: true,
        itemDescription: 'Bend 45 degree',
        catalog: Catalog.Custom,
      };
      const fittingSolution2: Partial<EstimateLineItem> = {
        id: '90x',
        annotationId: drawnAnnotations[3].id,
        annotationGroupId: annotationGroupId,
        drawingId: drawingId,
        isAutomaticFitting: true,
        itemDescription: 'Bend 90 degree',
        catalog: Catalog.Custom,
      };

      automaticFittingsFacade.fittingsSolutions$ = of([fittingSolution1, fittingSolution2]);
      annotationGroupsSignal.set(annotationGroups);

      const lineItem = createPartialLineItem();
      const mappedLineItem = createMockMappedLineItem(activeTakeoff, createMockDrawing(), estimateId, lineItem);
      (estimateLineItemMapperService.mapToEstimateLineItem as jest.Mock).mockReturnValue(mappedLineItem);

      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: lineItem }));

      let fitting1ExpectedDescription = fittingSolution1.itemDescription.concat(
        ` | ${annotationGroups[0].description} | 1/4`
      );
      let fitting2ExpectedDescription = fittingSolution2.itemDescription.concat(
        ` | ${annotationGroups[0].description} | 1/4`
      );

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createComponentLineItemsAnnotations({
          lineItems: [
            {
              ...mappedLineItem,
              annotationGroupId: annotationGroupId,
              annotationProperties: {
                annotationSourceName: 'sourceName' in annotationGroups[0] && annotationGroups[0].sourceName,
              },
            },
            <any>{
              isAutomaticFitting: fittingSolution1.isAutomaticFitting,
              catalog: fittingSolution1.catalog,
              id: fittingSolution1.id,
              annotationId: drawnAnnotations[1].id,
              itemDescription: fitting1ExpectedDescription,
              annotationGroupId: annotationGroupId,
              drawingId: drawingId,
              estimateId: estimateId,
              wbsMetadata: undefined,
              workBreakdown1: undefined,
              workBreakdown2: undefined,
              workBreakdown3: undefined,
              workBreakdown4: undefined,
              workBreakdown5: undefined,
              workBreakdown6: undefined,
            },
            <any>{
              isAutomaticFitting: fittingSolution2.isAutomaticFitting,
              catalog: fittingSolution2.catalog,
              id: fittingSolution2.id,
              annotationId: drawnAnnotations[3].id,
              itemDescription: fitting2ExpectedDescription,
              annotationGroupId: annotationGroupId,
              drawingId: drawingId,
              estimateId: estimateId,
              wbsMetadata: undefined,
              workBreakdown1: undefined,
              workBreakdown2: undefined,
              workBreakdown3: undefined,
              workBreakdown4: undefined,
              workBreakdown5: undefined,
              workBreakdown6: undefined,
            },
          ],
          annotationGroups: [
            expect.objectContaining({
              ...annotationGroups[0],
              annotations: [
                { id: '111', takeoffId: lineItemPipeId, type: 'line' }, //pipe
                { id: '222', takeoffId: lineItemPipeId, type: 'circle' }, //bend 45 (keeps parent pipe id)
                { id: '333', takeoffId: lineItemPipeId, type: 'line' }, //pipe
                { id: '444', takeoffId: lineItemPipeId, type: 'circle' }, //bend 90 (keeps parent pipe id)
              ],
            }),
          ],
        })
      );
    });

    it('should set annotationGroupId from estimateLineItem on each fitting in lineItemsFittings', () => {
      const lineItemPipeId = 'pipe_444';
      const drawnAnnotations = [
        { id: '111', takeoffId: lineItemPipeId, type: 'line' },
        { id: '222', takeoffId: null, type: 'circle' },
      ] as any;
      annotationGroups[0].annotations = drawnAnnotations;

      const drawingId = createMockDrawing().id;
      const annotationGroupId = annotationGroups[0].id;

      automaticFittingsFacade.isFittingGenerationEnabled$ = of(true);

      const fittingSolution: Partial<EstimateLineItem> = {
        id: '45x',
        annotationId: drawnAnnotations[1].id,
        drawingId: drawingId,
        isAutomaticFitting: true,
        itemDescription: 'Bend 45 degree',
        catalog: Catalog.Custom,
      };

      automaticFittingsFacade.fittingsSolutions$ = of([fittingSolution]);
      annotationGroupsSignal.set(annotationGroups);

      const lineItem = createPartialLineItem();
      const mappedLineItem = {
        ...createMockMappedLineItem(activeTakeoff, createMockDrawing(), estimateId, lineItem),
        measureType: ItemMeasureType.Length,
        annotationGroupId: annotationGroupId,
      };
      (estimateLineItemMapperService.mapToEstimateLineItem as jest.Mock).mockReturnValue(mappedLineItem);

      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: lineItem }));

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createComponentLineItemsAnnotations({
          lineItems: expect.arrayContaining([
            expect.objectContaining({
              id: fittingSolution.id,
              annotationGroupId: annotationGroupId,
            }),
          ]),
          annotationGroups: expect.any(Array),
        })
      );
    });

    it('should set workBreakdown properties on each fitting in lineItemsFittings', () => {
      const lineItemPipeId = 'pipe_444';
      const drawnAnnotations = [
        { id: '111', takeoffId: lineItemPipeId, type: 'line' },
        { id: '222', takeoffId: null, type: 'circle' },
      ] as any;
      annotationGroups[0].annotations = drawnAnnotations;

      automaticFittingsFacade.isFittingGenerationEnabled$ = of(true);

      const fittingSolution: Partial<EstimateLineItem> = {
        id: '45x',
        annotationId: drawnAnnotations[1].id,
        drawingId: createMockDrawing().id,
        isAutomaticFitting: true,
        itemDescription: 'Bend 45 degree',
        catalog: Catalog.Custom,
      };

      automaticFittingsFacade.fittingsSolutions$ = of([fittingSolution]);
      annotationGroupsSignal.set(annotationGroups);

      const lineItem = createPartialLineItem();
      const mappedLineItem = {
        ...createMockMappedLineItem(activeTakeoff, createMockDrawing(), estimateId, lineItem),
        measureType: ItemMeasureType.Length,
        workBreakdown1: 'WB1',
        workBreakdown2: 'WB2',
        workBreakdown3: 'WB3',
        workBreakdown4: 'WB4',
        workBreakdown5: 'WB5',
        workBreakdown6: 'WB6',
      };
      (estimateLineItemMapperService.mapToEstimateLineItem as jest.Mock).mockReturnValue(mappedLineItem);

      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: lineItem }));

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createComponentLineItemsAnnotations({
          lineItems: expect.arrayContaining([
            expect.objectContaining({
              id: fittingSolution.id,
              workBreakdown1: 'WB1',
              workBreakdown2: 'WB2',
              workBreakdown3: 'WB3',
              workBreakdown4: 'WB4',
              workBreakdown5: 'WB5',
              workBreakdown6: 'WB6',
            }),
          ]),
          annotationGroups: expect.any(Array),
        })
      );
    });

    it('should override mapped itemDescription with the action itemDescription', () => {
      annotationGroupsSignal.set(annotationGroups);

      const overriddenDescription = 'Action provided description';
      const lineItem = createPartialLineItem({ itemDescription: overriddenDescription });
      const mappedLineItem = {
        ...createMockMappedLineItem(activeTakeoff, createMockDrawing(), estimateId, lineItem),
        itemDescription: 'Mapped description',
      };
      (estimateLineItemMapperService.mapToEstimateLineItem as jest.Mock).mockReturnValue(mappedLineItem);

      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: lineItem }));

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createComponentLineItemsAnnotations({
          lineItems: [
            expect.objectContaining({
              ...mappedLineItem,
              itemDescription: overriddenDescription,
              annotationGroupId:
                'multiPageId' in annotationGroups[0] && annotationGroups[0].multiPageId
                  ? annotationGroups[0].multiPageId
                  : annotationGroups[0].id,
            }),
          ],
          annotationGroups: [
            expect.objectContaining({
              ...annotationGroups[0],
              description: overriddenDescription,
            }),
          ],
        })
      );
    });
  });

  describe('takeoffSuccess$', () => {
    [
      TakeoffOrchestratorAction.takeoffCreated,
      EstimateTakeoffAction.createLineItemSuccess,
      EstimateTakeoffAction.createAssemblySuccess,
    ].forEach((successAction) => {
      it('should dispatch the takeoffCommitSuccess when takeoff has been created successfully', () => {
        const emits = [];
        effect.takeoffSuccess$.subscribe((action) => emits.push(action));
        actions$.next(successAction);

        expect(emits[0]).toEqual(CoreTakeoffAction.takeoffCommitSuccess());
      });
    });
  });

  describe('takeoffError$', () => {
    [
      TakeoffOrchestratorAction.takeoffError,
      EstimateTakeoffAction.estimateTakeoffError,
      EstimateTakeoffAction.setIsLineItemDescriptionUniqueError,
    ].forEach((errorAction) => {
      it('should dispatch the takeoffCommitFailure action when an error occurs creating takeoff', () => {
        const emits = [];
        effect.takeoffError$.subscribe((action) => emits.push(action));
        actions$.next(errorAction);

        expect(emits[0]).toEqual(CoreTakeoffAction.takeoffCommitFailure());
      });
    });
  });
});
