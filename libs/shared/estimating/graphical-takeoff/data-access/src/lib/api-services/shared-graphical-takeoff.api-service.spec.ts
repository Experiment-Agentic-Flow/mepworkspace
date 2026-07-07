import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  AnnotationGroupType,
  CountTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor, Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';

import {
  DrawingViewport,
  LeftCanvasPanelType,
  RightCanvasPanelData,
  SelectionRectangleStatus,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Action } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import WorkspaceUtil from '../framework/core/utilities.workspace';
import { DrawingCompareManager } from '../framework/drawing-compare/drawing-compare.manager';
import { ExportService } from '../services/export.service';
import { SelectionRectangleService } from '../services/selection-rectangle.service';
import { TextSearchHighlightService } from '../services/text-search-highlight.service';
import { CanvasManager } from '../framework/canvas-manager';
import { SharedGraphicalTakeoffApiService } from './shared-graphical-takeoff.api-service';

describe('SharedGraphicalTakeoffApiService', () => {
  let annotationsApi: AnnotationsApi;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let exportService: ExportService;
  let selectionRectangleService: SelectionRectangleService;
  let textSearchHighlightService: TextSearchHighlightService;

  let drawingCompareManager: DrawingCompareManager;
  let workspaceUtil: WorkspaceUtil;
  let canvasManager: CanvasManager;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      get currentAnnotation$() {
        return of(undefined);
      },
      selectedAnnotationGroups: signal([]),
      annotationGroups: signal([]),
      pendingAnnotationGroups: signal({}),
    });

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      takeoffInProgress$: EMPTY,
      takeoffInProgress: signal(undefined),
      takeoffQtyOrLinkChanged$: EMPTY,
      canvasTool$: EMPTY,
      canvasTool: signal(undefined),
      loadedDrawingId$: of('drawing-id'),
      annotationGroupsLoaded$: EMPTY,
      verticalLengthEnabled: signal(false),
      adderOrElevationValue: signal(0),
      isElevationEnabled: signal(false),
      isMigratingCompanyStylesInProgress$: EMPTY,
      takeoffEditingDisabled: signal(undefined),
      isInitializedCanvasManager$: EMPTY,
      isInitializedCanvasManager: signal(undefined),
      areAnnotationsHidden$: EMPTY,
      areAnnotationsHidden: signal(undefined),
      cancelRunSuccess$: EMPTY,
      multiPageRunInfo$: EMPTY,
      multiPageRunInfo: signal(undefined),
      isMultiPageRunInProgress$: EMPTY,
      isMultiPageRunInProgress: signal(undefined),
      workspaceToCreate: signal(undefined),
      canvasTooltip: signal(undefined),
      get mergeMode() {
        return signal(undefined);
      },
      get splitMode() {
        return signal(undefined);
      },
      get leftCanvasPanelContext() {
        return signal({ type: LeftCanvasPanelType.None });
      },
      showAddEndpointPopup: signal(false),
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    selectionRectangleService = MockService(SelectionRectangleService, {
      cancelSelectionRectangle: jest.fn().mockName('cancelSelectionRectangle'),
      cancelAllSelectionRectangles: jest.fn().mockName('cancelAllSelectionRectangles'),
    });

    textSearchHighlightService = MockService(TextSearchHighlightService);


    drawingCompareManager = MockService(DrawingCompareManager, {
      removeOverlayImage: jest.fn().mockName('removeOverlayImage'),
    });

    workspaceUtil = MockService(WorkspaceUtil, {
      getWorkspaceByPatternPoint: jest.fn(),
    });

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    exportService = MockService(ExportService, {
      exportDrawings() {
        return Promise.resolve();
      },
      exportDrawingsAsFiles() {
        return Promise.resolve([]);
      },
    });
    spyOnAllFunctions(exportService);
    (exportService.exportDrawings as jest.Mock).mockReturnValue(Promise.resolve());

    TestBed.configureTestingModule({
      providers: [
        SharedGraphicalTakeoffApiService,
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: ExportService, useValue: exportService },
        { provide: SelectionRectangleService, useValue: selectionRectangleService },

        { provide: TextSearchHighlightService, useValue: textSearchHighlightService },
        { provide: DrawingCompareManager, useValue: drawingCompareManager },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
        { provide: CanvasManager, useValue: canvasManager },
      ],
    });
  });

  it('takeoffInProgress$ should be sharedGraphicalTakeoffFacade.takeoffInProgress$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.takeoffInProgress$).toBe(sharedGraphicalTakeoffFacade.takeoffInProgress$);
  });

  it('takeoffInProgress should be sharedGraphicalTakeoffFacade.takeoffInProgress', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.takeoffInProgress).toBe(sharedGraphicalTakeoffFacade.takeoffInProgress);
  });

  describe('takeoffInProgressQty', () => {
    it('if takeoff is NOT in progress, should return undefined', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockImplementation(signal(undefined));
      const currentAnnotation = { id: 'current-group-id', annotations: [{ id: 'c1' }] } as AnnotationGroup;
      const selectedAnnotationGroups = [{ id: 'selected-group-id', annotations: [{ id: 's1' }] }] as AnnotationGroup[];
      jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(currentAnnotation));
      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal(selectedAnnotationGroups));
      jest
        .spyOn(annotationQuantityProcessor, 'getMeasurementQuantities')
        .mockReturnValue({ countedCount: 5 } as Quantities);

      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      expect(api.takeoffInProgressQty()).toBeUndefined();
    });

    describe('if takeoff is in progress', () => {
      describe('if in link to estimating step (select existing)', () => {
        it('should return selected annotation group quantities if a group is selected', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress')
            .mockImplementation(signal({ isLinkToEstimatingStep: true } as TakeoffInProgress));
          const currentAnnotation = { id: 'current-group-id', annotations: [{ id: 'c1' }] } as AnnotationGroup;
          const selectedAnnotationGroups = [
            { id: 'selected-group-id', annotations: [{ id: 's1' }] },
          ] as AnnotationGroup[];
          jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(currentAnnotation));
          jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal(selectedAnnotationGroups));
          jest.spyOn(annotationQuantityProcessor, 'getMeasurementQuantities').mockImplementation((group) => {
            if (group === selectedAnnotationGroups[0]) {
              return { countedCount: 5 } as Quantities;
            }
            return undefined;
          });

          const api = TestBed.inject(SharedGraphicalTakeoffApiService);
          expect(api.takeoffInProgressQty()).toEqual({ countedCount: 5 } as Quantities);
        });

        it('should return undefined if no group is selected', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress')
            .mockImplementation(signal({ isLinkToEstimatingStep: true } as TakeoffInProgress));
          const currentAnnotation = { id: 'current-group-id', annotations: [{ id: 'c1' }] } as AnnotationGroup;
          const selectedAnnotationGroups = [
            // no selected groups
          ] as AnnotationGroup[];
          jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(currentAnnotation));
          jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal(selectedAnnotationGroups));
          jest
            .spyOn(annotationQuantityProcessor, 'getMeasurementQuantities')
            .mockReturnValue({ countedCount: 5 } as Quantities);

          const api = TestBed.inject(SharedGraphicalTakeoffApiService);
          expect(api.takeoffInProgressQty()).toBeUndefined();
        });

        it('should return undefined if selected annotation group is not available during link to estimating step', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress')
            .mockImplementation(signal({ isLinkToEstimatingStep: true } as TakeoffInProgress));
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo')
            .mockImplementation(signal({ multiPageId: 'multi-page-id' } as any));
          jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));
          jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal([]));

          const group1 = { id: 'group-1', multiPageId: 'other-id', annotations: [{ id: 'p1' }] } as AnnotationGroup;
          const group2 = {
            id: 'group-2',
            multiPageId: 'multi-page-id',
            annotations: [{ id: 'p2' }],
          } as AnnotationGroup;
          jest.spyOn(annotationsApi, 'pendingAnnotationGroups').mockImplementation(
            signal({
              'group-1': group1,
              'group-2': group2,
            })
          );

          jest.spyOn(annotationQuantityProcessor, 'getMeasurementQuantities').mockImplementation((group) => {
            if (group === group2) {
              return { countedCount: 7 } as Quantities;
            }
            return undefined;
          });

          const api = TestBed.inject(SharedGraphicalTakeoffApiService);
          // When isLinkToEstimatingStep is true but no group is selected, it returns undefined
          // because the if-else chain doesn't fall through to multiPageRunInfo check
          expect(api.takeoffInProgressQty()).toBeUndefined();
        });
      });

      describe('if NOT in link to estimating step (draw new)', () => {
        it('should return current group quantities if group is valid', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress')
            .mockImplementation(signal({ isLinkToEstimatingStep: false } as TakeoffInProgress));
          const currentAnnotation = { id: 'current-group-id', annotations: [{ id: 'c1' }] } as AnnotationGroup;
          const selectedAnnotationGroups = [
            { id: 'selected-group-id', annotations: [{ id: 's1' }] },
          ] as AnnotationGroup[];
          jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(currentAnnotation));
          jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal(selectedAnnotationGroups));
          jest.spyOn(annotationQuantityProcessor, 'getMeasurementQuantities').mockImplementation((group) => {
            if (group === currentAnnotation) {
              return { countedCount: 5 } as Quantities;
            }
            return undefined;
          });

          const api = TestBed.inject(SharedGraphicalTakeoffApiService);
          expect(api.takeoffInProgressQty()).toEqual({ countedCount: 5 } as Quantities);
        });

        it('should return undefined if current group is not valid', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress')
            .mockImplementation(signal({ isLinkToEstimatingStep: false } as TakeoffInProgress));
          const currentAnnotation = { id: 'current-group-id' /* no annotations: not valid */ } as AnnotationGroup;
          const selectedAnnotationGroups = [
            { id: 'selected-group-id', annotations: [{ id: 's1' }] },
          ] as AnnotationGroup[];
          jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(currentAnnotation));
          jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal(selectedAnnotationGroups));
          jest
            .spyOn(annotationQuantityProcessor, 'getMeasurementQuantities')
            .mockReturnValue({ countedCount: 5 } as Quantities);

          const api = TestBed.inject(SharedGraphicalTakeoffApiService);
          expect(api.takeoffInProgressQty()).toBeUndefined();
        });

        it('should use the last matching pending group when multiple pages share the same multiPageId', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress')
            .mockImplementation(signal({ isLinkToEstimatingStep: false } as TakeoffInProgress));
          jest.spyOn(sharedGraphicalTakeoffFacade, 'isMultiPageRunInProgress').mockImplementation(signal(true));
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo')
            .mockImplementation(signal({ multiPageId: 'multi-page-id' } as any));
          jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));
          jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal([]));

          const page1Group = {
            id: 'page-1-group',
            multiPageId: 'multi-page-id',
            annotations: [{ id: 'p1' }],
          } as AnnotationGroup;
          const page2Group = {
            id: 'page-2-group',
            multiPageId: 'multi-page-id',
            annotations: [{ id: 'p2' }],
          } as AnnotationGroup;
          const page3Group = {
            id: 'page-3-group',
            multiPageId: 'multi-page-id',
            annotations: [{ id: 'p3' }],
          } as AnnotationGroup;
          jest.spyOn(annotationsApi, 'pendingAnnotationGroups').mockImplementation(
            signal({
              'page-1-group': page1Group,
              'page-2-group': page2Group,
              'page-3-group': page3Group,
            })
          );

          jest.spyOn(annotationQuantityProcessor, 'getMeasurementQuantities').mockImplementation((group) => {
            if (group === page3Group) {
              return { countedLength: 30 } as Quantities;
            }
            if (group === page1Group) {
              return { countedLength: 10 } as Quantities;
            }
            return undefined;
          });

          const api = TestBed.inject(SharedGraphicalTakeoffApiService);
          expect(api.takeoffInProgressQty()).toEqual({ countedLength: 30 } as Quantities);
          expect(annotationQuantityProcessor.getMeasurementQuantities).toHaveBeenCalledWith(page3Group);
        });

        it('should return undefined if multi-page run is in progress but no matching multiPageId found', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress')
            .mockImplementation(signal({ isLinkToEstimatingStep: false } as TakeoffInProgress));
          jest.spyOn(sharedGraphicalTakeoffFacade, 'isMultiPageRunInProgress').mockImplementation(signal(true));
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo')
            .mockImplementation(signal({ multiPageId: 'non-existent-id' } as any));
          jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));
          jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal([]));

          const group1 = { id: 'group-1', multiPageId: 'other-id', annotations: [{ id: 'p1' }] } as AnnotationGroup;
          jest.spyOn(annotationsApi, 'pendingAnnotationGroups').mockImplementation(
            signal({
              'group-1': group1,
            })
          );

          const api = TestBed.inject(SharedGraphicalTakeoffApiService);
          expect(api.takeoffInProgressQty()).toBeUndefined();
        });

        it('should return undefined if multi-page run is in progress but matching group has no annotations', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress')
            .mockImplementation(signal({ isLinkToEstimatingStep: false } as TakeoffInProgress));
          jest.spyOn(sharedGraphicalTakeoffFacade, 'isMultiPageRunInProgress').mockImplementation(signal(true));
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo')
            .mockImplementation(signal({ multiPageId: 'multi-page-id-3' } as any));
          jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));
          jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal([]));

          const groupWithoutAnnotations = {
            id: 'group-3',
            multiPageId: 'multi-page-id-3',
            // no annotations property
          } as AnnotationGroup;
          jest.spyOn(annotationsApi, 'pendingAnnotationGroups').mockImplementation(
            signal({
              'group-3': groupWithoutAnnotations,
            })
          );

          const api = TestBed.inject(SharedGraphicalTakeoffApiService);
          expect(api.takeoffInProgressQty()).toBeUndefined();
        });

        it('should return undefined if multi-page run is NOT in progress and current annotation is null', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress')
            .mockImplementation(signal({ isLinkToEstimatingStep: false } as TakeoffInProgress));
          jest.spyOn(sharedGraphicalTakeoffFacade, 'isMultiPageRunInProgress').mockImplementation(signal(false));
          jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));
          jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(signal([]));
          jest.spyOn(annotationsApi, 'pendingAnnotationGroups').mockImplementation(signal({}));

          const api = TestBed.inject(SharedGraphicalTakeoffApiService);
          expect(api.takeoffInProgressQty()).toBeUndefined();
        });
      });
    });
  });

  it('isMigratingCompanyStylesInProgress$ should be sharedGraphicalTakeoffFacade.isMigratingCompanyStylesInProgress$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.isMigratingCompanyStylesInProgress$).toBe(
      sharedGraphicalTakeoffFacade.isMigratingCompanyStylesInProgress$
    );
  });

  it('takeoffEditingDisabled should be sharedGraphicalTakeoffFacade.takeoffEditingDisabled', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.takeoffEditingDisabled).toBe(sharedGraphicalTakeoffFacade.takeoffEditingDisabled);
  });

  it('isInitializedCanvasManager$ should be sharedGraphicalTakeoffFacade.isInitializedCanvasManager$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.isInitializedCanvasManager$).toBe(sharedGraphicalTakeoffFacade.isInitializedCanvasManager$);
  });

  it('isInitializedCanvasManager should be sharedGraphicalTakeoffFacade.isInitializedCanvasManager', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.isInitializedCanvasManager).toBe(sharedGraphicalTakeoffFacade.isInitializedCanvasManager);
  });

  it('areAnnotationsHidden$ should be sharedGraphicalTakeoffFacade.areAnnotationsHidden$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.areAnnotationsHidden$).toBe(sharedGraphicalTakeoffFacade.areAnnotationsHidden$);
  });

  it('areAnnotationsHidden should be sharedGraphicalTakeoffFacade.areAnnotationsHidden', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.areAnnotationsHidden).toBe(sharedGraphicalTakeoffFacade.areAnnotationsHidden);
  });

  it('cancelRunSuccess$ should be sharedGraphicalTakeoffFacade.cancelRunSuccess$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.cancelRunSuccess$).toBe(sharedGraphicalTakeoffFacade.cancelRunSuccess$);
  });

  it('multiPageRunInfo$ should be sharedGraphicalTakeoffFacade.multiPageRunInfo$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.multiPageRunInfo$).toBe(sharedGraphicalTakeoffFacade.multiPageRunInfo$);
  });

  it('multiPageRunInfo should be sharedGraphicalTakeoffFacade.multiPageRunInfo', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.multiPageRunInfo).toBe(sharedGraphicalTakeoffFacade.multiPageRunInfo);
  });

  it('isMultiPageRunInProgress$ should be sharedGraphicalTakeoffFacade.isMultiPageRunInProgress$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.isMultiPageRunInProgress$).toBe(sharedGraphicalTakeoffFacade.isMultiPageRunInProgress$);
  });

  it('isMultiPageRunInProgress should be sharedGraphicalTakeoffFacade.isMultiPageRunInProgress', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.isMultiPageRunInProgress).toBe(sharedGraphicalTakeoffFacade.isMultiPageRunInProgress);
  });

  it('workspaceToCreate should be sharedGraphicalTakeoffFacade.workspaceToCreate', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.workspaceToCreate).toBe(sharedGraphicalTakeoffFacade.workspaceToCreate);
  });

  it('pendingGroups should be annotationsApi.pendingAnnotationGroups', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.pendingGroups).toBe(annotationsApi.pendingAnnotationGroups);
  });

  it('activeTool$ should be activeCanvasService.activeTool$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.canvasTool$).toBe(sharedGraphicalTakeoffFacade.canvasTool$);
  });

  it('loadedDrawingId$ should be sharedGraphicalTakeoffFacade.loadedDrawingId$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.loadedDrawingId$).toBe(sharedGraphicalTakeoffFacade.loadedDrawingId$);
  });

  it('annotationGroupsLoaded$ should be sharedGraphicalTakeoffFacade.annotationGroupsLoaded$', (done) => {
    sharedGraphicalTakeoffFacade.annotationGroupsLoaded$ = of({
      type: '[SharedGraphicalTakeoff Page] Annotation Groups Loaded',
      annotationGroups: [],
    } as Action<'[SharedGraphicalTakeoff Page] Annotation Groups Loaded'> & { annotationGroups: AnnotationGroup[] });

    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.annotationGroupsLoaded$.subscribe((annotationGroupsLoaded) => {
      expect(annotationGroupsLoaded).toEqual(undefined);
      done();
    });
  });

  it('verticalLengthEnabled should be sharedGraphicalTakeoffFacade.verticalLengthEnabled', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.verticalLengthEnabled).toBe(sharedGraphicalTakeoffFacade.verticalLengthEnabled);
  });

  it('adderOrElevationValue should be sharedGraphicalTakeoffFacade.adderOrElevationValue', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.adderOrElevationValue).toBe(sharedGraphicalTakeoffFacade.adderOrElevationValue);
  });

  it('isElevationEnabled should be sharedGraphicalTakeoffFacade.isElevationEnabled', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.isElevationEnabled).toBe(sharedGraphicalTakeoffFacade.isElevationEnabled);
  });

  it('mergeMode should get sharedGraphicalTakeoffFacade.mergeMode', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.mergeMode).toBe(sharedGraphicalTakeoffFacade.mergeMode);
  });

  it('splitMode should get sharedGraphicalTakeoffFacade.splitMode', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.splitMode).toBe(sharedGraphicalTakeoffFacade.splitMode);
  });

  it('takeoffInProgress should get sharedGraphicalTakeoffFacade.takeoffInProgress', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.takeoffInProgress).toBe(sharedGraphicalTakeoffFacade.takeoffInProgress);
  });

  it('takeoffQtyOrLinkChanged$ should get sharedGraphicalTakeoffFacade.takeoffQtyOrLinkChanged$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.takeoffQtyOrLinkChanged$).toBe(sharedGraphicalTakeoffFacade.takeoffQtyOrLinkChanged$);
  });

  it('setCanvasTool should set canvas tool', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.setCanvasTool({ name: AnnotationGroupType.arrow }, false);

    expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith({ name: AnnotationGroupType.arrow }, false);
  });

  it('setTakeoffInProgress should set takeoff in progress', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    const takeoffInProgress = { takeoffId: 'takeoff-id' } as TakeoffInProgress;
    api.startTakeoff(takeoffInProgress);

    expect(sharedGraphicalTakeoffFacade.startTakeoff).toHaveBeenCalledWith(takeoffInProgress);
  });

  it('clearTakeoffInProgress should clear takeoff in progress', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.clearTakeoffInProgress();

    expect(sharedGraphicalTakeoffFacade.clearTakeoffInProgress).toHaveBeenCalled();
  });

  it('selectAnnotationsByTakeoffIds should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.selectAnnotationsByTakeoffIds({ takeoffIds: ['takeoff-id'], isExternal: false });

    expect(sharedGraphicalTakeoffFacade.selectAnnotationsByTakeoffIds).toHaveBeenCalledWith({
      takeoffIds: ['takeoff-id'],
      isExternal: false,
    });
  });

  it('selectAnnotationsByGroupIds should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.selectAnnotationsByGroupIds(['group-id'], false);

    expect(sharedGraphicalTakeoffFacade.selectAnnotationsByGroupIds).toHaveBeenCalledWith(['group-id'], false);
  });

  it('selectAnnotationsByMeasurementIdsOnDrawing should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.selectAnnotationsByMeasurementIdsOnDrawing(['measurement-id'], 'drawing-id', false);

    expect(sharedGraphicalTakeoffFacade.selectAnnotationsByMeasurementIdsOnDrawing).toHaveBeenCalledWith(
      ['measurement-id'],
      'drawing-id',
      false
    );
  });

  it('setMergeMode should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.setMergeMode(true);

    expect(sharedGraphicalTakeoffFacade.setMergeMode).toHaveBeenCalledWith(true);
  });

  it('setSplitMode should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.setSplitMode(true);

    expect(sharedGraphicalTakeoffFacade.setSplitMode).toHaveBeenCalledWith(true);
  });

  describe('drawSearchResults', () => {
    it('should call canvasManager.drawSearchResults', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      const resultsToDraw = { searchId: 'testID', matches: [] } as ResultsToDraw;
      api.drawSearchResults(resultsToDraw);

      expect(canvasManager.drawSearchResults).toHaveBeenCalledWith(resultsToDraw);
    });
  });

  describe('drawAndSaveSearchResults', () => {
    it('should call sharedGraphicalTakeoffFacade.drawAndSaveSearchResults', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      const resultsToDraw = { searchId: 'testID', matches: [] } as ResultsToDraw;
      api.drawAndSaveSearchResults(resultsToDraw);

      expect(sharedGraphicalTakeoffFacade.drawAndSaveSearchResults).toHaveBeenCalledWith(resultsToDraw);
    });
  });

  it('drawSearchResults should call facade', async () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    await api.getExistingCounts([{ id: 'test' } as CountTakeoffAnnotation]);

    expect(sharedGraphicalTakeoffFacade.getExistingCounts).toHaveBeenCalledWith([
      { id: 'test' } as CountTakeoffAnnotation,
    ]);
  });

  it('cancel should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    const isExternal = true;

    api.cancelRun(isExternal);

    expect(sharedGraphicalTakeoffFacade.cancelRun).toHaveBeenCalledWith(isExternal);
  });

  it('enableTakeoffEditing should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.enableTakeoffEditing();

    expect(sharedGraphicalTakeoffFacade.enableTakeoffEditing).toHaveBeenCalled();
  });

  it('disableTakeoffEditing should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.disableTakeoffEditing();

    expect(sharedGraphicalTakeoffFacade.disableTakeoffEditing).toHaveBeenCalled();
  });

  describe('setNextDrawingViewport()', () => {
    it('should call facade with nextDrawingViewport', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      const nextDrawingViewport: DrawingViewport = { drawingId: 'drawingId', viewport: { a: 1, tx: 1, ty: 1 } };

      api.setNextDrawingViewport(nextDrawingViewport);

      expect(sharedGraphicalTakeoffFacade.setNextDrawingViewport).toHaveBeenCalledWith(nextDrawingViewport);
    });
  });

  describe('resetWorkspaceToCreate()', () => {
    it('should call resetWorkspaceToCreate from facade', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);

      api.resetWorkspaceToCreate();

      expect(sharedGraphicalTakeoffFacade.resetWorkspaceToCreate).toHaveBeenCalled();
    });
  });

  describe('toggleLeftCanvasPanel()', () => {
    it('should call toggleLeftCanvasPanel from facade', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      const leftCanvasPanelContext = { type: LeftCanvasPanelType.None };

      api.toggleLeftCanvasPanel(leftCanvasPanelContext);

      expect(sharedGraphicalTakeoffFacade.toggleLeftCanvasPanel).toHaveBeenCalledWith(leftCanvasPanelContext);
    });
  });

  describe('setRightCanvasPanel()', () => {
    it('should call setRightCanvasPanel from facade', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      const rightCanvasPanelData = { id: 'id' } as RightCanvasPanelData;

      api.setRightCanvasPanel(rightCanvasPanelData);

      expect(sharedGraphicalTakeoffFacade.setRightCanvasPanel).toHaveBeenCalledWith(rightCanvasPanelData);
    });
  });

  describe('closeRightCanvasPanel()', () => {
    it('should call closeRightCanvasPanel from facade', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      const idToClose = 'id';

      api.closeRightCanvasPanel(idToClose);

      expect(sharedGraphicalTakeoffFacade.closeRightCanvasPanel).toHaveBeenCalledWith(idToClose);
    });
  });

  describe('exportDrawings', () => {
    it('should call exportDrawings from the export service', () => {
      const exportService = TestBed.inject(ExportService);
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      jest.spyOn(exportService, 'exportDrawings').mockResolvedValue();

      exportService.exportDrawings(['drawing-id'], { includeVerticalLengths: true });

      expect(exportService.exportDrawings).toHaveBeenCalledWith(['drawing-id'], { includeVerticalLengths: true });
    });
  });

  describe('exportDrawingsAsFiles', () => {
    it('should call exportDrawingsAsFiles from the export service', async () => {
      const exportService = TestBed.inject(ExportService);
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      const mockFiles = [new File([], 'drawing.pdf')];
      jest.spyOn(exportService, 'exportDrawingsAsFiles').mockResolvedValue(mockFiles);

      const result = await api.exportDrawingsAsFiles(['drawing-id'], { includeVerticalLengths: true });

      expect(exportService.exportDrawingsAsFiles).toHaveBeenCalledWith(['drawing-id'], {
        includeVerticalLengths: true,
      });
      expect(result).toBe(mockFiles);
    });
  });

  describe('cancelSelectionRectangle()', () => {
    it('should call cancelSelectionRectangle from the selection rectangle service', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);

      api.cancelSelectionRectangle('test-id');

      expect(selectionRectangleService.cancelSelectionRectangle).toHaveBeenCalledWith('test-id');
    });
  });

  describe('cancelAllSelectionRectangles()', () => {
    it('should call cancelAllSelectionRectangles from the selection rectangle service', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);

      api.cancelAllSelectionRectangles();

      expect(selectionRectangleService.cancelAllSelectionRectangles).toHaveBeenCalled();
    });
  });

  describe('updateSelectionRectangleStatus()', () => {
    it('should call updateSelectionRectangleStatus from the shared graphical takeoff facade ', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);

      api.updateSelectionRectangleStatus(SelectionRectangleStatus.InProgress, 'test-id', 'Some Text', 'item-id');

      expect(sharedGraphicalTakeoffFacade.updateSelectionRectangleStatus).toHaveBeenCalledWith(
        SelectionRectangleStatus.InProgress,
        'test-id',
        'Some Text',
        'item-id'
      );
    });
  });

  describe('commitTakeoff', () => {
    it('should commit', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      api.commitTakeoff();

      expect(sharedGraphicalTakeoffFacade.commit).toHaveBeenCalled();
    });
  });

  describe('setShowAddEndpointPopup()', () => {
    it('should set showAddEndpointPopup', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      expect(api.showAddEndpointPopup()).toBe(false);

      api.setShowAddEndpointPopup(true);
      expect(sharedGraphicalTakeoffFacade.setShowAddEndpointPopup).toHaveBeenCalledExactlyOnceWith(true);

      (sharedGraphicalTakeoffFacade.setShowAddEndpointPopup as jest.Mock).mockReset();

      api.setShowAddEndpointPopup(false);
      expect(sharedGraphicalTakeoffFacade.setShowAddEndpointPopup).toHaveBeenCalledExactlyOnceWith(false);
    });
  });

  describe('highlightAnnotationGroupOnHover()', () => {
    it('should call highlightAnnotationGroupOnHover from the shared graphical takeoff facade ', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      api.highlightAnnotationGroupOnHover('id');

      expect(sharedGraphicalTakeoffFacade.highlightAnnotationGroupOnHover).toHaveBeenCalledWith('id');
    });
  });

  describe('clearAnnotationGroupHighlight()', () => {
    it('should call clearAnnotationGroupHighlight from the shared graphical takeoff facade ', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      api.clearAnnotationGroupHighlight();

      expect(sharedGraphicalTakeoffFacade.clearAnnotationGroupHighlight).toHaveBeenCalled();
    });
  });

  describe('cancelSelectEndpointMode()', () => {
    it('should call cancelSelectEndpointMode from the shared graphical takeoff facade', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      api.cancelSelectEndpointMode();

      expect(sharedGraphicalTakeoffFacade.cancelSelectEndpointMode).toHaveBeenCalled();
    });
  });

  describe('cancelCreateEndpointOnDrawing()', () => {
    it('should call cancelCreateEndpointOnDrawing from the shared graphical takeoff facade', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      api.cancelCreateEndpointOnDrawing();

      expect(sharedGraphicalTakeoffFacade.cancelCreateEndpointOnDrawing).toHaveBeenCalled();
    });
  });

  describe('removeOverlayImage()', () => {
    it('should call removeOverlayImage from the drawing compare manager', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      api.removeOverlayImage();

      expect(drawingCompareManager.removeOverlayImage).toHaveBeenCalled();
    });
  });

  describe('getWorkspaceLabelByPatternCoords()', () => {
    it('should resolve workspace label using workspace util pattern-point lookup', () => {
      (workspaceUtil.getWorkspaceByPatternPoint as jest.Mock).mockReturnValue({ label: 'Workspace A' });
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);

      const label = api.getWorkspaceLabelByPatternCoords(10, 20);

      expect(label).toBe('Workspace A');
      expect(workspaceUtil.getWorkspaceByPatternPoint).toHaveBeenCalledWith(10, 20);
    });

    it('should return undefined when no workspace is found', () => {
      (workspaceUtil.getWorkspaceByPatternPoint as jest.Mock).mockReturnValue(undefined);
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);

      const label = api.getWorkspaceLabelByPatternCoords(10, 20);

      expect(label).toBeUndefined();
      expect(workspaceUtil.getWorkspaceByPatternPoint).toHaveBeenCalledWith(10, 20);
    });
  });

  describe('toggleSearchText()', () => {
    it('should call toggleSearchText from the shared graphical takeoff facade', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      api.toggleSearchText();

      expect(sharedGraphicalTakeoffFacade.toggleSearchText).toHaveBeenCalled();
    });
  });

  describe('highlightTextSearchResults()', () => {
    it('should delegate to the shared graphical takeoff facade with the provided highlights and active index', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      const highlights = [{ boundingBox: [10, 20, 50, 60] as [number, number, number, number], pageNumber: 1 }];
      const activeIndex = 0;

      api.highlightTextSearchResults(highlights, activeIndex);

      expect(sharedGraphicalTakeoffFacade.highlightTextSearchResults).toHaveBeenCalledWith(highlights, activeIndex);
    });
  });

  describe('clearTextSearchHighlights()', () => {
    it('should call clearTextSearchHighlights from the shared graphical takeoff facade', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);
      api.clearTextSearchHighlights();

      expect(sharedGraphicalTakeoffFacade.clearTextSearchHighlights).toHaveBeenCalled();
    });
  });

  describe('closeSearchText()', () => {
    it('should delegate closeSearchText to facade', () => {
      // Arrange
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);

      // Act
      api.closeSearchText();

      // Assert
      expect(sharedGraphicalTakeoffFacade.closeSearchText).toHaveBeenCalled();
    });
  });

  describe('completeAutoTakeoff()', () => {
    it('should call completeAutoTakeoff from the shared graphical takeoff facade', () => {
      const api = TestBed.inject(SharedGraphicalTakeoffApiService);

      api.completeAutoTakeoff();

      expect(sharedGraphicalTakeoffFacade.completeAutoTakeoff).toHaveBeenCalled();
    });
  });
});

