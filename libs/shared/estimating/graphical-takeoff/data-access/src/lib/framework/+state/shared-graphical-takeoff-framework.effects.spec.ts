import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  CountTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { Count, ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import * as SharedGraphicalTakeoffActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  CanvasCommand,
  COMMAND,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, Subject } from 'rxjs';
import { AnnotationSelectionManager } from '../core/annotation-selection.manager';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { PolarUtils } from '../core/utilities.polar';
import { UncountUtils } from '../core/utilities.uncount';
import { ActiveCanvasService } from './active.canvas.service';
import { SharedGraphicalTakeoffFrameworkEffects } from './shared-graphical-takeoff-framework.effects';

describe('SharedGraphicalTakeoffFrameworkEffects', () => {
  let actions$: Observable<Action>;
  let effects: SharedGraphicalTakeoffFrameworkEffects;
  let annotationsApi: AnnotationsApi;
  let annotationSelectionManager: AnnotationSelectionManager;
  let canvasManager: CanvasManager;
  let activeCanvasService: ActiveCanvasService;
  let featureFlagsApi: FeatureFlagsApi;
  let drawingsApi: DrawingsApi;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      get selectedAnnotationGroups$() {
        return EMPTY;
      },
      get currentAnnotation$() {
        return EMPTY;
      },
    });

    annotationSelectionManager = MockService(AnnotationSelectionManager);
    spyOnAllFunctions(annotationSelectionManager);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    activeCanvasService = MockService(ActiveCanvasService, {
      get activeTool() {
        return {};
      },
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      get featureFlagData$() {
        return EMPTY;
      },
    });

    drawingsApi = MockService(DrawingsApi, {
      get activeDrawingScale$() {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        SharedGraphicalTakeoffFrameworkEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationSelectionManager, useValue: annotationSelectionManager },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
      ],
    });
  });

  beforeEach(() => {
    DisconnectUtils.isDisconnectIsActive = false;
    PolarUtils.override = false;
    UncountUtils.isUncountedIsActive = false;
  });

  it('should be created', () => {
    effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
    expect(effects).toBeTruthy();
  });

  describe('selectAnnotationsByTakeoffIds$', () => {
    it('should select annotations by takeoff ids', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({ takeoffIds: ['1', '2'], isExternal: false }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.selectAnnotationsByTakeoffIds$.subscribe();

      getTestScheduler().flush();

      expect(annotationSelectionManager.selectAnnotationsByTakeoffIds).toHaveBeenCalledWith(['1', '2'], false);
    });
  });

  describe('selectAnnotationsByGroupIds$', () => {
    it('should select annotations by group ids', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.selectAnnotationsByGroupIds({ groupIds: ['1', '2'], isExternal: false }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.selectAnnotationsByGroupIds$.subscribe();

      getTestScheduler().flush();

      expect(annotationSelectionManager.selectAnnotationsByGroupIds).toHaveBeenCalledWith(['1', '2'], false);
    });
  });

  describe('drawSearchResults$', () => {
    it('should draw search results', () => {
      const resultsToDraw: ResultsToDraw = {
        searchId: 'testId',
        matches: [],
        addingMissedSymbols: false,
      };
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.drawSearchResults({ resultsToDraw }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.drawSearchResults$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.drawSearchResults).toHaveBeenCalledWith(resultsToDraw);
    });
  });

  describe('activateAutoRenameDrawingTool$', () => {
    it('should activate auto rename drawing tool', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.activateAutoRenameDrawingTool(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.activateAutoRenameDrawingTool$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.changeTool).toHaveBeenCalledWith({
        id: 'canvasToolAutoRenameDrawing',
        type: 'annotation',
        command: 'drawAnnotation',
        category: 'annotations',
        tool: {
          name: 'Pattern Search',
          source: 'canvasToolAutoRenameDrawing',
          secondarySearchArea: undefined,
        },
      } as CanvasCommand);
    });
  });

  describe('activateAutoCountTool$', () => {
    it('should activate auto count tool', () => {
      let secondarySearchArea: SecondarySearchArea = {
        searchId: 'testId',
        centerX: 0,
        centerY: 0,
        height: 0,
        width: 0,
        orientation: 0,
      };
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.activateAutoCountTool({ secondarySearchArea }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.activateAutoCountTool$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.changeTool).toHaveBeenCalledWith({
        id: 'canvasToolAutoCountSearch',
        type: 'annotation',
        command: 'drawAnnotation',
        category: 'annotations',
        tool: {
          name: 'Pattern Search',
          source: 'canvasToolAutoCountSearch',
          secondarySearchArea: secondarySearchArea,
        },
      } as CanvasCommand);
    });
  });

  describe('activateAutoCountMissedSymbolsTool$', () => {
    it('should activate auto count missed symbol tool', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.activateAutoCountMissedSymbolsTool(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.activateAutoCountMissedSymbolsTool$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.changeTool).toHaveBeenCalledWith({
        type: 'annotation',
        command: 'drawAnnotation',
        category: 'annotations',
        tool: {
          name: 'missingSymbol',
        },
      } as CanvasCommand);
    });
  });

  describe('getExistingCounts$', () => {
    it('should get existing counts', () => {
      const countableAnnotations = [{ id: '1' }] as CountTakeoffAnnotation[];
      const counts = [{ centerX: 5 }] as Count[];
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.getExistingCounts({ countableAnnotations }),
      });
      canvasManager.getExistingCounts = jasmine.createSpy().and.returnValue(counts);
      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

      expect(effects.getExistingCounts$).toBeObservable(
        hot('-a', { a: SharedGraphicalTakeoffActions.getExistingCountsResults({ counts }) })
      );
    });
  });

  describe('copy$', () => {
    it('should copy', () => {
      actions$ = hot('a', {
        a: SharedGraphicalTakeoffActions.copy(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.copy$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.copy).toHaveBeenCalled();
    });
  });

  describe('paste$', () => {
    it('should paste', () => {
      actions$ = hot('a', {
        a: SharedGraphicalTakeoffActions.paste(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.paste$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.paste).toHaveBeenCalled();
    });
  });

  describe('undoInRun$', () => {
    it('should undo in run', () => {
      actions$ = hot('a', {
        a: SharedGraphicalTakeoffActions.undoInRun(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.undoInRun$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.undoInRun).toHaveBeenCalled();
    });
  });

  describe('cancelRun$', () => {
    it('should cancel the run', () => {
      const isExternal = true;
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.cancelRun({ isExternal }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.cancelRun$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(isExternal);
    });

    it('should not reset active tool if the active canvas service is not initialized', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.resetActiveTool(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.resetActiveTool$.subscribe();
      spyOnProperty(activeCanvasService, 'isInitializedCanvasManager').and.returnValue(true);

      getTestScheduler().flush();

      expect(canvasManager.resetActiveTool).toHaveBeenCalled();
    });
  });

  describe('resetActiveTool$', () => {
    it('should reset active tool if the active canvas service is initialized', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.resetActiveTool(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.resetActiveTool$.subscribe();
      spyOnProperty(activeCanvasService, 'isInitializedCanvasManager').and.returnValue(true);

      getTestScheduler().flush();

      expect(canvasManager.resetActiveTool).toHaveBeenCalled();
    });

    it('should not reset active tool if the active canvas service is not initialized', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.resetActiveTool(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.resetActiveTool$.subscribe();
      spyOnProperty(activeCanvasService, 'isInitializedCanvasManager').and.returnValue(true);

      getTestScheduler().flush();

      expect(canvasManager.resetActiveTool).toHaveBeenCalled();
    });
  });

  describe('activateAddToRunTool$', () => {
    it('should not activate add to run tool if are selected multiple annotations groups', () => {
      spyOnProperty(featureFlagsApi, 'featureFlagData$', 'get').and.returnValue(
        of({ TruEst_LC_BranchLengthTakeoff: true } as FeatureToggleData)
      );

      spyOnProperty(annotationsApi, 'selectedAnnotationGroups$', 'get').and.returnValue(
        of([{ annotations: [], id: '1' } as AnnotationGroup, { annotations: [], id: '2' } as AnnotationGroup])
      );
      spyOnProperty(annotationsApi, 'currentAnnotation$', 'get').and.returnValue(of(undefined));

      const actionSubject = new Subject<Action>();
      actions$ = actionSubject.asObservable();

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.activateAddToRunTool$.subscribe();

      actionSubject.next(SharedGraphicalTakeoffActions.activateAddToRunTool());

      expect(canvasManager.changeTool).not.toHaveBeenCalled();
    });

    it('should not activate add to run tool if there is an annotation in progress', () => {
      spyOnProperty(featureFlagsApi, 'featureFlagData$', 'get').and.returnValue(
        of({ TruEst_LC_BranchLengthTakeoff: true } as FeatureToggleData)
      );

      spyOnProperty(annotationsApi, 'selectedAnnotationGroups$', 'get').and.returnValue(
        of([
          {
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.lengthTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      spyOnProperty(annotationsApi, 'currentAnnotation$', 'get').and.returnValue(of({} as AnnotationGroup));

      const actionSubject = new Subject<Action>();
      actions$ = actionSubject.asObservable();

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.activateAddToRunTool$.subscribe();

      actionSubject.next(SharedGraphicalTakeoffActions.activateAddToRunTool());

      expect(canvasManager.changeTool).not.toHaveBeenCalled();
    });

    it('should not activate add to run tool if the takeoff in progress is in link to estimating step', () => {
      spyOnProperty(featureFlagsApi, 'featureFlagData$', 'get').and.returnValue(
        of({ TruEst_LC_BranchLengthTakeoff: true } as FeatureToggleData)
      );

      spyOnProperty(annotationsApi, 'selectedAnnotationGroups$', 'get').and.returnValue(
        of([
          {
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.lengthTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      spyOnProperty(annotationsApi, 'currentAnnotation$', 'get').and.returnValue(of(undefined));
      spyOnProperty(activeCanvasService, 'takeoffInProgress', 'get').and.returnValue({
        isLinkToEstimatingStep: true,
      } as TakeoffInProgress);

      const actionSubject = new Subject<Action>();
      actions$ = actionSubject.asObservable();

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.activateAddToRunTool$.subscribe();

      actionSubject.next(SharedGraphicalTakeoffActions.activateAddToRunTool());

      expect(canvasManager.changeTool).not.toHaveBeenCalled();
    });

    it('should not activate add to run tool if the annotation does not support add to run', () => {
      spyOnProperty(featureFlagsApi, 'featureFlagData$', 'get').and.returnValue(
        of({ TruEst_LC_BranchLengthTakeoff: true } as FeatureToggleData)
      );

      spyOnProperty(annotationsApi, 'selectedAnnotationGroups$', 'get').and.returnValue(
        of([
          {
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.lengthTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      spyOnProperty(annotationsApi, 'currentAnnotation$', 'get').and.returnValue(of(undefined));
      spyOnProperty(activeCanvasService, 'takeoffInProgress', 'get').and.returnValue({
        isLinkToEstimatingStep: false,
      } as TakeoffInProgress);

      spyOn(AnnotationObjectInfo, 'supportAddToRun').and.returnValue(false);

      const actionSubject = new Subject<Action>();
      actions$ = actionSubject.asObservable();

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.activateAddToRunTool$.subscribe();

      actionSubject.next(SharedGraphicalTakeoffActions.activateAddToRunTool());

      expect(canvasManager.changeTool).not.toHaveBeenCalled();
    });

    it('should activate add to run tool for lengthTakeoff', () => {
      spyOnProperty(featureFlagsApi, 'featureFlagData$', 'get').and.returnValue(
        of({ TruEst_LC_BranchLengthTakeoff: true } as FeatureToggleData)
      );

      spyOnProperty(annotationsApi, 'selectedAnnotationGroups$', 'get').and.returnValue(
        of([
          {
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.lengthTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      spyOnProperty(annotationsApi, 'currentAnnotation$', 'get').and.returnValue(of(undefined));
      spyOnProperty(activeCanvasService, 'takeoffInProgress', 'get').and.returnValue({
        isLinkToEstimatingStep: false,
      } as TakeoffInProgress);
      spyOn(AnnotationObjectInfo, 'supportAddToRun').and.returnValue(true);

      const actionSubject = new Subject<Action>();
      actions$ = actionSubject.asObservable();

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.activateAddToRunTool$.subscribe();

      actionSubject.next(SharedGraphicalTakeoffActions.activateAddToRunTool());

      expect(canvasManager.changeTool).toHaveBeenCalledWith({
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        tool: {
          name: AnnotationGroupType.lengthTakeoff,
          isAddition: true,
          groupId: 'groupId',
          additionStartId: 'annotationId',
        },
      } as CanvasCommand);
    });

    it('should activate add to run tool for manualCountTakeoff', () => {
      spyOnProperty(featureFlagsApi, 'featureFlagData$', 'get').and.returnValue(
        of({ TruEst_LC_BranchLengthTakeoff: true } as FeatureToggleData)
      );

      spyOnProperty(annotationsApi, 'selectedAnnotationGroups$', 'get').and.returnValue(
        of([
          {
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.manualCountTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      spyOnProperty(annotationsApi, 'currentAnnotation$', 'get').and.returnValue(of(undefined));
      spyOnProperty(activeCanvasService, 'takeoffInProgress', 'get').and.returnValue({
        isLinkToEstimatingStep: false,
      } as TakeoffInProgress);
      spyOn(AnnotationObjectInfo, 'supportAddToRun').and.returnValue(true);

      const actionSubject = new Subject<Action>();
      actions$ = actionSubject.asObservable();

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.activateAddToRunTool$.subscribe();

      actionSubject.next(SharedGraphicalTakeoffActions.activateAddToRunTool());

      expect(canvasManager.changeTool).toHaveBeenCalledWith({
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        tool: {
          name: AnnotationGroupType.manualCountTakeoff,
          isAddition: true,
          groupId: 'groupId',
          additionStartId: 'annotationId',
        },
      } as CanvasCommand);
    });

    it('should activate add to run tool for autoCountTakeoff', () => {
      spyOnProperty(featureFlagsApi, 'featureFlagData$', 'get').and.returnValue(
        of({ TruEst_LC_BranchLengthTakeoff: true } as FeatureToggleData)
      );

      spyOnProperty(annotationsApi, 'selectedAnnotationGroups$', 'get').and.returnValue(
        of([
          {
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.autoCountTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      spyOnProperty(annotationsApi, 'currentAnnotation$', 'get').and.returnValue(of(undefined));
      spyOnProperty(activeCanvasService, 'takeoffInProgress', 'get').and.returnValue({
        isLinkToEstimatingStep: false,
      } as TakeoffInProgress);
      spyOn(AnnotationObjectInfo, 'supportAddToRun').and.returnValue(true);

      const actionSubject = new Subject<Action>();
      actions$ = actionSubject.asObservable();

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.activateAddToRunTool$.subscribe();

      actionSubject.next(SharedGraphicalTakeoffActions.activateAddToRunTool());

      expect(canvasManager.changeTool).toHaveBeenCalledWith({
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        tool: {
          name: AnnotationGroupType.autoCountTakeoff,
          isAddition: true,
          groupId: 'groupId',
          additionStartId: 'annotationId',
        },
      } as CanvasCommand);
    });

    it('should activate add to run tool without additionStartId if the "TruEst_LC_BranchLengthTakeoff" feature flag is disabled', () => {
      spyOnProperty(featureFlagsApi, 'featureFlagData$', 'get').and.returnValue(
        of({ TruEst_LC_BranchLengthTakeoff: false } as FeatureToggleData)
      );

      spyOnProperty(annotationsApi, 'selectedAnnotationGroups$', 'get').and.returnValue(
        of([
          {
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.lengthTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      spyOnProperty(annotationsApi, 'currentAnnotation$', 'get').and.returnValue(of(undefined));
      spyOnProperty(activeCanvasService, 'takeoffInProgress', 'get').and.returnValue({
        isLinkToEstimatingStep: false,
      } as TakeoffInProgress);
      spyOn(AnnotationObjectInfo, 'supportAddToRun').and.returnValue(true);

      const actionSubject = new Subject<Action>();
      actions$ = actionSubject.asObservable();

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.activateAddToRunTool$.subscribe();

      actionSubject.next(SharedGraphicalTakeoffActions.activateAddToRunTool());

      expect(canvasManager.changeTool).toHaveBeenCalledWith({
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        tool: {
          name: AnnotationGroupType.lengthTakeoff,
          isAddition: true,
          groupId: 'groupId',
        },
      } as CanvasCommand);
    });

    it('should activate add to run tool with additionStartId if the "TruEst_LC_BranchLengthTakeoff" feature flag is enable and selected annotation is circle', () => {
      spyOnProperty(featureFlagsApi, 'featureFlagData$', 'get').and.returnValue(
        of({ TruEst_LC_BranchLengthTakeoff: true } as FeatureToggleData)
      );

      spyOnProperty(annotationsApi, 'selectedAnnotationGroups$', 'get').and.returnValue(
        of([
          {
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.lengthTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      spyOnProperty(annotationsApi, 'currentAnnotation$', 'get').and.returnValue(of(undefined));
      spyOnProperty(activeCanvasService, 'takeoffInProgress', 'get').and.returnValue({
        isLinkToEstimatingStep: false,
      } as TakeoffInProgress);
      spyOn(AnnotationObjectInfo, 'supportAddToRun').and.returnValue(true);

      const actionSubject = new Subject<Action>();
      actions$ = actionSubject.asObservable();

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.activateAddToRunTool$.subscribe();

      actionSubject.next(SharedGraphicalTakeoffActions.activateAddToRunTool());

      expect(canvasManager.changeTool).toHaveBeenCalledWith({
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        tool: {
          name: AnnotationGroupType.lengthTakeoff,
          isAddition: true,
          groupId: 'groupId',
          additionStartId: 'annotationId',
        },
      } as CanvasCommand);
    });
  });

  describe('uncountAnnotation$', () => {
    it('should set is uncounted active to true', () => {
      UncountUtils.isUncountedIsActive = false;

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.uncountAnnotation(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.uncountAnnotation$.subscribe();

      getTestScheduler().flush();

      expect(UncountUtils.isUncountedIsActive).toBeTrue();
    });
  });

  describe('disconnect$', () => {
    it('should set DisconnectUtils.isDisconnectIsActive to true', () => {
      expect(DisconnectUtils.isDisconnectIsActive).toBeFalse();

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.disconnect(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.disconnect$.subscribe();

      getTestScheduler().flush();

      expect(DisconnectUtils.isDisconnectIsActive).toBeTrue();
    });
  });

  describe('togglePolarOverride$', () => {
    it('should set polar override to true', () => {
      expect(PolarUtils.override).toBeFalse();

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.togglePolarOverride(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.togglePolarOverride$.subscribe();

      getTestScheduler().flush();

      expect(PolarUtils.override).toBeTrue();
    });
  });

  describe('toggleAddersAndElevations$', () => {
    it('should not call canvasManager.toggleAddersAndElevations if the active drawing scale is Isometric', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.toggleAddersAndElevations(),
      });

      spyOnProperty(drawingsApi, 'activeDrawingScale$', 'get').and.returnValue(
        of({
          scaleType: ScaleType.NoScale,
        } as Scale)
      );

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.toggleAddersAndElevations$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.toggleAddersAndElevationsMode).not.toHaveBeenCalled();
    });

    it('should not call canvasManager.toggleAddersAndElevations if the active tool is not length takeoff', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.toggleAddersAndElevations(),
      });

      spyOnProperty(drawingsApi, 'activeDrawingScale$', 'get').and.returnValue(
        of({
          scaleType: ScaleType.Imperial,
        } as Scale)
      );

      spyOnProperty(activeCanvasService, 'activeTool', 'get').and.returnValue({
        name: 'test',
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.toggleAddersAndElevations$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.toggleAddersAndElevationsMode).not.toHaveBeenCalled();
    });

    it('should call canvasManager.toggleAddersAndElevations if the active drawing scale is not Isometric and the active tool is length takeoff', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.toggleAddersAndElevations(),
      });

      spyOnProperty(drawingsApi, 'activeDrawingScale$', 'get').and.returnValue(
        of({
          scaleType: ScaleType.Imperial,
        } as Scale)
      );

      spyOnProperty(activeCanvasService, 'activeTool', 'get').and.returnValue({
        name: AnnotationGroupType.lengthTakeoff,
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.toggleAddersAndElevations$.subscribe();

      getTestScheduler().flush();

      expect(canvasManager.toggleAddersAndElevationsMode).toHaveBeenCalled();
    });
  });
});
