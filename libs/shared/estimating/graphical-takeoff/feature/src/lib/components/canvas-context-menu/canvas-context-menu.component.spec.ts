import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationEndpoint,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationUpdateHelper } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import {
  CanvasSettings,
  UserCompanySettings,
  verticalLength,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import {
  SharedGraphicalTakeoffFeatures,
  TakeoffInProgress,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  AnnotationAddPointProcessor,
  AnnotationDeleteProcessor,
  AnnotationMergeProcessor,
  AnnotationSaveProcessor,
  AnnotationSplitProcessor,
  AutoBranchingManager,
  CanvasManager,
  ContextEventsProcessor,
  ContextInfo,
  ContextProcessor,
  KeyboardEventsHandler,
  PendingSelectionManager,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  FabricLengthTakeoffAnnotation,
  FabricObject,
  FabricPathwayAnnotation,
  FabricPathwayCircleAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MeasurementsApi, MeasurementsFeatures } from '@hcworkspace/shared/estimating/measurements/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CanvasContextMenuComponent, ContextMenuItem } from './canvas-context-menu.component';

describe('CanvasContextMenuComponent', () => {
  let component: CanvasContextMenuComponent;
  let fixture: ComponentFixture<CanvasContextMenuComponent>;
  let annotationAddPointProcessor: AnnotationAddPointProcessor;
  let annotationDeleteProcessor: AnnotationDeleteProcessor;
  let annotationMergeProcessor: AnnotationMergeProcessor;
  let annotationsApi: AnnotationsApi;
  let annotationSplitProcessor: AnnotationSplitProcessor;
  let autoBranchingManager: AutoBranchingManager;
  let canvasManager: CanvasManager;
  let contextEventsProcessor: ContextEventsProcessor;
  let contextProcessor: ContextProcessor;
  let drawingCompareApi: DrawingCompareApi;
  let drawingsApi: DrawingsApi;
  let featureFlagsApi: FeatureFlagsApi;
  let keyboardEventsHandler: KeyboardEventsHandler;
  let measurementsApi: MeasurementsApi;
  let measurementsFeatures: MeasurementsFeatures;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;
  let stateService: StateService;
  let pendingSelectionManager: PendingSelectionManager;
  let annotationSaveProcessor: AnnotationSaveProcessor;

  beforeEach(() => {
    stateService = {
      linkAnnotationGroup: jest.fn() as any,
    } as StateService;

    annotationAddPointProcessor = MockService(AnnotationAddPointProcessor);
    spyOnAllFunctions(annotationAddPointProcessor);

    annotationsApi = MockService(AnnotationsApi, {
      setOrderAndSaveAnnotationGroups: jest.fn(),
      scheduleAnnotationGroupUpdate: jest.fn(),
      updateHelper: MockService(AnnotationUpdateHelper, {
        updateGroup_setCircleCounted: jest.fn(),
      }),
    });

    annotationDeleteProcessor = MockService(AnnotationDeleteProcessor);
    spyOnAllFunctions(annotationDeleteProcessor);

    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    contextEventsProcessor = MockService(ContextEventsProcessor);
    spyOnAllFunctions(contextEventsProcessor);

    contextProcessor = MockService(ContextProcessor);
    spyOnAllFunctions(contextProcessor);
    jest.spyOn(contextProcessor, 'canCopy').mockReturnValue({ visible: false, disabled: false });

    keyboardEventsHandler = MockService(KeyboardEventsHandler);
    spyOnAllFunctions(keyboardEventsHandler);

    annotationSplitProcessor = MockService(AnnotationSplitProcessor);
    spyOnAllFunctions(annotationSplitProcessor);

    autoBranchingManager = MockService(AutoBranchingManager);
    spyOnAllFunctions(autoBranchingManager);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      canLinkToEstimating: signal(false),
      splitMode: signal(false),
      takeoffInProgress: signal(undefined),
      verticalLengthEnabled: signal(false),
      endPoints: signal([]),
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      addersElevation: signal(true),
      mergeSplit: signal(true),
      multiPage: signal(true),
    });

    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
      get canvasSettings$() {
        return of({ verticalLength: 'Adder' } as CanvasSettings);
      },
      canvasSettings: signal({} as CanvasSettings),

      userCompanySettings$: of({} as UserCompanySettings),
      userCompanySettings: signal({} as UserCompanySettings),
    });
    spyOnAllFunctions(sharedUserCompanySettingsApi);

    annotationMergeProcessor = MockService(AnnotationMergeProcessor);
    spyOnAllFunctions(annotationMergeProcessor);

    drawingsApi = MockService(DrawingsApi, {
      get activeDrawingScale$() {
        return EMPTY;
      },
    });

    drawingCompareApi = MockService(DrawingCompareApi, {
      activeContext: signal({ type: DrawingCompareContextType.None }),
      setNextManualAlignStep() {},
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    measurementsApi = MockService(MeasurementsApi, {
      findInSummary: jest.fn().mockName('MeasurementsApi.findInSummary'),
      isSummaryOpen: signal(true),
    });

    measurementsFeatures = MockService(MeasurementsFeatures, {
      inAppSummary: signal(true),
    });

    pendingSelectionManager = MockService(PendingSelectionManager, {
      anyPendingSelection: jest.fn().mockReturnValue(false),
    });

    TestBed.configureTestingModule({
      declarations: [CanvasContextMenuComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DevextremeTestDoublesModule,
      ],
      providers: [
        { provide: AnnotationAddPointProcessor, useValue: annotationAddPointProcessor },
        { provide: AnnotationDeleteProcessor, useValue: annotationDeleteProcessor },
        { provide: AnnotationMergeProcessor, useValue: annotationMergeProcessor },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: AnnotationSplitProcessor, useValue: annotationSplitProcessor },
        { provide: AutoBranchingManager, useValue: autoBranchingManager },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: ContextEventsProcessor, useValue: contextEventsProcessor },
        { provide: ContextProcessor, useValue: contextProcessor },
        { provide: DrawingCompareApi, useValue: drawingCompareApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: KeyboardEventsHandler, useValue: keyboardEventsHandler },
        { provide: MeasurementsApi, useValue: measurementsApi },
        { provide: MeasurementsFeatures, useValue: measurementsFeatures },
        { provide: PendingSelectionManager, useValue: pendingSelectionManager },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        { provide: SharedUserCompanySettingsApi, useValue: sharedUserCompanySettingsApi },
        { provide: StateService, useValue: stateService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    // making sure we don't reuse values from a previous test
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(CanvasContextMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  describe('onShowing()', () => {
    it('should show nothing if e is falsy', () => {
      createComponent().onShowing(null);

      expect(contextEventsProcessor.onContextMenu).not.toHaveBeenCalled();
    });

    let e;
    beforeEach(() => {
      e = {};
    });

    it('should show nothing if jQEvent is falsy', () => {
      createComponent().onShowing(e);

      expect(contextEventsProcessor.onContextMenu).not.toHaveBeenCalled();
      expect(e.cancel).not.toBe(true);
    });

    describe('if jQEvent is defined', () => {
      beforeEach(() => {
        e = { jQEvent: new MouseEvent('test') };
      });

      it('should show nothing if contextInfo is falsy', () => {
        createComponent().onShowing(e);

        expect(contextEventsProcessor.onContextMenu).toHaveBeenCalledWith(e.jQEvent);
        expect(component.items.length).toBe(0);
      });

      describe('if contextInfo is returned', () => {
        let contextInfo: ContextInfo;
        beforeEach(() => {
          contextInfo = { objects: [{ id: 'test', lastContextMenuPointer: { x: 10, y: 20 } }] } as ContextInfo;
          (contextEventsProcessor.onContextMenu as jest.Mock).mockReturnValue(contextInfo);
        });

        it('should not show context menu if the merge annotations process is started', () => {
          jest.spyOn(pendingSelectionManager, 'anyPendingSelection').mockReturnValue(true);

          createComponent().onShowing(e);

          expect(component.items.length).toBe(0);
          expect(contextEventsProcessor.onContextMenu).not.toHaveBeenCalled();
        });

        it('should not show context menu if the split annotations process is started', () => {
          jest.spyOn(sharedGraphicalTakeoffFacade, 'splitMode').mockImplementation(signal(true));

          createComponent().onShowing(e);

          expect(component.items.length).toBe(0);
          expect(contextEventsProcessor.onContextMenu).not.toHaveBeenCalled();
        });

        describe('undoInRunMenuItem', () => {
          it('should show undo item if run supports undo and not disabled', () => {
            (contextProcessor.canUndoInRun as any).mockReturnValue(true);
            (contextProcessor.undoDisabled as any).mockReturnValue(false);

            createComponent().onShowing(e);

            const item = component.items.find((x) => x.id === 'undoInRunMenuItem');
            expect(item).toBeDefined();
            expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.undoInRun');
            expect(item.disabled).toBeFalse();

            item.callback();
            expect(sharedGraphicalTakeoffFacade.undoInRun).toHaveBeenCalledWith();
          });

          it('should disable undo when run supports undo but undo has been disabled', () => {
            (contextProcessor.canUndoInRun as any).mockReturnValue(true);
            (contextProcessor.undoDisabled as any).mockReturnValue(true);

            createComponent().onShowing(e);

            const item = component.items.find((x) => x.id === 'undoInRunMenuItem');
            expect(item).toBeDefined();
            expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.undoInRun');
            expect(item.disabled).toBeTrue();
          });

          it('should not show undo item if run does not support undo', () => {
            (contextProcessor.canUndoInRun as any).mockReturnValue(false);
            (contextProcessor.undoDisabled as any).mockReturnValue(false);

            createComponent().onShowing(e);

            const item = component.items.find((x) => x.id === 'undoInRunMenuItem');
            expect(item).not.toBeDefined();
            expect(canvasManager.undoInRun).not.toHaveBeenCalled();
          });
        });

        describe('nextInDrawingCompareMenuItem', () => {
          it('should show next item and call setNextManualAlignStep when run supports next and not disabled', () => {
            drawingCompareApi.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep1 });
            (contextProcessor.canNextInDrawingCompare as any).mockReturnValue(true);
            (contextProcessor.nextDisabledInDrawingCompare as any).mockReturnValue(false);

            createComponent().onShowing(e);
            jest.spyOn(drawingCompareApi, 'setNextManualAlignStep');

            const item = component.items.find((x) => x.id === 'nextInDrawingCompareMenuItem');
            expect(item).toBeDefined();
            expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.next');
            expect(item.disabled).toBeFalse();

            item.callback();
            expect(drawingCompareApi.setNextManualAlignStep).toHaveBeenCalled();
          });

          it('should disable next when run supports next but next has been disabled', () => {
            (contextProcessor.canNextInDrawingCompare as any).mockReturnValue(true);
            (contextProcessor.nextDisabledInDrawingCompare as any).mockReturnValue(true);

            createComponent().onShowing(e);

            const item = component.items.find((x) => x.id === 'nextInDrawingCompareMenuItem');
            expect(item).toBeDefined();
            expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.next');
            expect(item.disabled).toBeTrue();
          });

          it('should not show next item if run does not support undo', () => {
            drawingCompareApi.activeContext = signal({ type: DrawingCompareContextType.AlignmentManualStep1 });
            (contextProcessor.canNextInDrawingCompare as any).mockReturnValue(false);
            (contextProcessor.nextDisabledInDrawingCompare as any).mockReturnValue(false);
            jest.spyOn(drawingCompareApi, 'setNextManualAlignStep');

            createComponent().onShowing(e);

            const item = component.items.find((x) => x.id === 'undoInRunMenuItem');
            expect(item).not.toBeDefined();
            expect(drawingCompareApi.setNextManualAlignStep).not.toHaveBeenCalled();
          });
        });

        describe('commit item', () => {
          it('should be shown if can commit', () => {
            (contextProcessor.canCommit as any).mockReturnValue(true);

            createComponent().onShowing(e);

            const item = component.items.find((x) => x.id === 'commitRunMenuItem');
            expect(item).toBeDefined();
            expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.commit');

            item.callback();
            expect(sharedGraphicalTakeoffFacade.commit).toHaveBeenCalled();
          });

          it('should be disabled if in link to estimating step ("Select existing") but cannot link', () => {
            (contextProcessor.canCommit as any).mockReturnValue(true);
            jest
              .spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress')
              .mockImplementation(signal({ isLinkToEstimatingStep: true } as TakeoffInProgress));
            jest.spyOn(sharedGraphicalTakeoffFacade, 'canLinkToEstimating').mockImplementation(signal(false));

            createComponent().onShowing(e);

            const item = component.items.find((x) => x.id === 'commitRunMenuItem');
            expect(item).toBeDefined();
            expect(item.disabled).toBeTrue();
          });
        });

        it('should show multi page run item if canMultiPageRun is true and isMultiPageRunsEnabled is true', () => {
          (contextProcessor.canMultiPageRun as any).mockReturnValue(true);
          jest.spyOn(sharedGraphicalTakeoffFeatures, 'multiPage').mockImplementation(signal(true));

          createComponent().onShowing(e);

          const item = component.items.find((x) => x.id === 'multiPageRunMenuItem');
          item.callback();
          expect(item).toBeDefined();
          expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.multiPageRun');
        });

        it('should not show multi page run item if canMultiPageRun is true and isMultiPageRunsEnabled is false', () => {
          (contextProcessor.canMultiPageRun as any).mockReturnValue(true);
          jest.spyOn(sharedGraphicalTakeoffFeatures, 'multiPage').mockImplementation(signal(false));

          createComponent().onShowing(e);

          const item = component.items.find((x) => x.id === 'multiPageRunMenuItem');
          expect(item).not.toBeDefined();
        });

        describe('AddersAndElevations', () => {
          describe('Adders (vertical length is type Adder)', () => {
            it('should show enable adders item if canToggleAddersAndElevations is true and verticalLengthEnabled is false', () => {
              (contextProcessor.canToggleAddersAndElevations as any).mockReturnValue(true);
              jest.spyOn(sharedGraphicalTakeoffFacade, 'verticalLengthEnabled').mockReturnValue(false);

              createComponent();
              component.onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleAddersMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.adder.enable');

              item.callback();
              expect(sharedGraphicalTakeoffFacade.toggleAddersAndElevations).toHaveBeenCalled();
            });

            it('should not show adders item if canToggleAddersAndElevations is false', () => {
              (contextProcessor.canToggleAddersAndElevations as any).mockReturnValue(false);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleAddersMenuItem');
              expect(item).not.toBeDefined();

              expect(sharedGraphicalTakeoffFacade.toggleAddersAndElevations).not.toHaveBeenCalled();
            });

            it('should not show adders item if canToggleAddersAndElevations is true and isAddersAndElevationsEnabled is false', () => {
              (contextProcessor.canToggleAddersAndElevations as any).mockReturnValue(true);
              jest.spyOn(sharedGraphicalTakeoffFeatures, 'addersElevation').mockImplementation(signal(false));

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleAddersMenuItem');
              expect(item).not.toBeDefined();

              expect(sharedGraphicalTakeoffFacade.toggleAddersAndElevations).not.toHaveBeenCalled();
            });

            it('should show disable adders item if canToggleAddersAndElevations is true and verticalLengthEnabled is true', () => {
              (contextProcessor.canToggleAddersAndElevations as any).mockReturnValue(true);
              jest.spyOn(sharedGraphicalTakeoffFacade, 'verticalLengthEnabled').mockReturnValue(true);

              createComponent();
              component.onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleAddersMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.adder.disable');

              item.callback();
              expect(sharedGraphicalTakeoffFacade.toggleAddersAndElevations).toHaveBeenCalled();
            });
          });

          describe('Elevations (vertical length is type Elevation)', () => {
            beforeEach(() => {
              jest
                .spyOn(sharedUserCompanySettingsApi, 'canvasSettings$', 'get')
                .mockReturnValue(of({ verticalLength: verticalLength.elevation } as CanvasSettings));

              createComponent();
            });

            it('should show enable elevations menu-item if canToggleAddersAndElevations is true and verticalLengthEnabled is false', () => {
              (contextProcessor.canToggleAddersAndElevations as any).mockReturnValue(true);
              jest.spyOn(sharedGraphicalTakeoffFacade, 'verticalLengthEnabled').mockReturnValue(false);

              component.onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleElevationMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.elevation.enable');

              item.callback();
              expect(sharedGraphicalTakeoffFacade.toggleAddersAndElevations).toHaveBeenCalled();
            });

            it('should not show elevations menu-item if canToggleAddersAndElevations is false', () => {
              (contextProcessor.canToggleAddersAndElevations as any).mockReturnValue(false);

              component.onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleElevationMenuItem');
              expect(item).not.toBeDefined();

              expect(sharedGraphicalTakeoffFacade.toggleAddersAndElevations).not.toHaveBeenCalled();
            });

            it('should not show elevations menu-item if canToggleAddersAndElevations is true and isAddersAndElevationsEnabled is false', () => {
              (contextProcessor.canToggleAddersAndElevations as any).mockReturnValue(true);
              jest.spyOn(sharedGraphicalTakeoffFeatures, 'addersElevation').mockImplementation(signal(false));

              component.onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleElevationMenuItem');
              expect(item).not.toBeDefined();

              expect(sharedGraphicalTakeoffFacade.toggleAddersAndElevations).not.toHaveBeenCalled();
            });

            it('should show disable elevations menu-item if canToggleAddersAndElevations is true and verticalLengthEnabled is true', () => {
              (contextProcessor.canToggleAddersAndElevations as any).mockReturnValue(true);
              jest.spyOn(sharedGraphicalTakeoffFacade, 'verticalLengthEnabled').mockReturnValue(true);

              component.onShowing(e);

              const item = component.items.find((x) => x.id === 'toggleElevationMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.elevation.disable');

              item.callback();
              expect(sharedGraphicalTakeoffFacade.toggleAddersAndElevations).toHaveBeenCalled();
            });
          });
        });

        describe('activeDrawingScale$', () => {
          it('should return isIsometric as true when scale type is NoScale ', () => {
            jest
              .spyOn(drawingsApi, 'activeDrawingScale$', 'get')
              .mockReturnValue(of({ scaleType: ScaleType.NoScale } as Scale));

            createComponent();

            expect(component.isIsometric).toBeTruthy();
          });

          it('should return isIsometric as false when scale type is not NoScale', () => {
            jest
              .spyOn(drawingsApi, 'activeDrawingScale$', 'get')
              .mockReturnValue(of({ scaleType: ScaleType.Imperial } as Scale));

            createComponent();
            expect(component.isIsometric).toBeFalsy();
          });

          it('should return isIsometric as false when scale is undefined', () => {
            jest.spyOn(drawingsApi, 'activeDrawingScale$', 'get').mockReturnValue(of(undefined));

            createComponent();
            expect(component.isIsometric).toBeFalsy();
          });
        });

        it('should show cancel item if can cancel', () => {
          (contextProcessor.canCancel as any).mockReturnValue(true);

          createComponent().onShowing(e);

          const item = component.items.find((x) => x.id === 'cancelRunMenuItem');
          expect(item).toBeDefined();
          expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.cancel');

          item.callback();
          expect(sharedGraphicalTakeoffFacade.cancelRun).toHaveBeenCalledWith(false);
        });

        it('should not show Copy item if is not selected object ', () => {
          (contextProcessor.canCopy as any).mockReturnValue(false);

          createComponent().onShowing(e);

          const item = component.items.find((x) => x.id === 'copyMenuItem');
          expect(item).toBeUndefined();

          expect(sharedGraphicalTakeoffFacade.copy).not.toHaveBeenCalled();
        });

        it('should show Paste item if is not selected object and exist clipboard', () => {
          (contextProcessor.canPaste as any).mockReturnValue(true);

          createComponent().onShowing(e);

          const item = component.items.find((x) => x.id === 'pasteMenuItem');
          expect(item).toBeDefined();
          expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.paste');

          item.callback();
          expect(sharedGraphicalTakeoffFacade.paste).toHaveBeenCalledWith();
        });

        it('should not show the "Paste" item if not exist clipboard', () => {
          (contextProcessor.canPaste as any).mockReturnValue(false);

          createComponent().onShowing(e);

          const item = component.items.find((x) => x.id === 'pasteMenuItem');
          expect(item).toBeUndefined();

          expect(sharedGraphicalTakeoffFacade.paste).not.toHaveBeenCalled();
        });

        describe('Set as Endpoint', () => {
          it('should show the "Set as Endpoint" item if the selected object supports being an endpoint', () => {
            jest.spyOn(contextProcessor, 'canSetAsEndpoint').mockReturnValue(true);

            createComponent().onShowing(e);

            const item = component.items.find((x) => x.id === 'setAsEndpointMenuItem');
            expect(item).toBeDefined();
            expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.setAsEndpoint');
          });

          it('should NOT show the "Set as Endpoint" item if the selected object does not support being an endpoint', () => {
            jest.spyOn(contextProcessor, 'canSetAsEndpoint').mockReturnValue(false);

            createComponent().onShowing(e);

            expect(component.items.some((x) => x.id === 'setAsEndpointMenuItem')).toBe(false);
          });

          it('should call setShowAddEndpointPopup on click', () => {
            jest.spyOn(contextProcessor, 'canSetAsEndpoint').mockReturnValue(true);

            createComponent().onShowing(e);
            const item = component.items.find((x) => x.id === 'setAsEndpointMenuItem');
            item.callback();

            expect(sharedGraphicalTakeoffFacade.setShowAddEndpointPopup).toHaveBeenCalledWith(true);
          });
        });

        describe('selectedObject', () => {
          let selectedObject: ContextInfo['selectedObject'];
          beforeEach(() => {
            selectedObject = { id: 'test-selected-object-id', groupId: 'test-group-id' };
            contextInfo.selectedObject = selectedObject;
          });

          describe('Bring Forward and Backwards', () => {
            it('should show bring to front item if z order can be changed', () => {
              (contextProcessor.canChangeZOrder as any).mockReturnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'annotationBringToFront');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.bringToFront');

              item.callback();
              expect(annotationsApi.setOrderAndSaveAnnotationGroups).toHaveBeenCalledExactlyOnceWith(
                [selectedObject.groupId],
                'front'
              );
              expect(canvasManager.changeAnnotationZOrder).toHaveBeenCalledWith(selectedObject, 'front');
            });

            it('should show bring forward item if z order can be changed', () => {
              (contextProcessor.canChangeZOrder as any).mockReturnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'annotationBringForward');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.bringForward');

              item.callback();

              expect(annotationsApi.setOrderAndSaveAnnotationGroups).toHaveBeenCalledExactlyOnceWith(
                [selectedObject.groupId],
                'forward'
              );
              expect(canvasManager.changeAnnotationZOrder).toHaveBeenCalledWith(selectedObject, 'forward');
            });

            it('should show send backward item if z order can be changed', () => {
              (contextProcessor.canChangeZOrder as any).mockReturnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'annotationSendBackward');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.sendBackward');

              item.callback();
              expect(annotationsApi.setOrderAndSaveAnnotationGroups).toHaveBeenCalledExactlyOnceWith(
                [selectedObject.groupId],
                'backward'
              );
              expect(canvasManager.changeAnnotationZOrder).toHaveBeenCalledWith(selectedObject, 'backward');
            });

            it('should show send to back item if z order can be changed', () => {
              (contextProcessor.canChangeZOrder as any).mockReturnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'annotationSendToBack');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.sendToBack');

              item.callback();
              expect(annotationsApi.setOrderAndSaveAnnotationGroups).toHaveBeenCalledExactlyOnceWith(
                [selectedObject.groupId],
                'back'
              );
              expect(canvasManager.changeAnnotationZOrder).toHaveBeenCalledWith(selectedObject, 'back');
            });
          });

          [true, false].forEach((locked) =>
            it(`should show ${locked ? 'Lock' : 'Unlock'} if the annotation is ${
              locked ? 'locked' : 'unlocked'
            } and can toggle lock`, () => {
              selectedObject.locked = locked;

              const groups = [
                [{ groupId: 'test-group-id1' }],
                [{ groupId: 'test-group-id2' }],
              ] as ContextInfo['groups'];
              contextInfo.groups = groups;

              (contextProcessor.canToggleLock as any).mockReturnValue(true);

              createComponent().onShowing(e);

              const itemIndex = component.items.findIndex(
                (x) => x.id === 'annotationWorkspace' + (locked ? 'Unlock' : 'Lock')
              );
              const item = component.items[itemIndex];
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.' + (locked ? 'unlock' : 'lock'));

              item.callback();

              expect(annotationsApi.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith(
                'test-group-id',
                expect.any(Function)
              );
            })
          );

          describe('Add to Run', () => {
            it('should show the "Add to Run" item if the selected object support add to run', () => {
              (contextProcessor.canAddToRun as jest.Mock).mockReturnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'addToRunMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.addToRun');

              item.callback();
              expect(sharedGraphicalTakeoffFacade.activateAddToRunTool).toHaveBeenCalled();
            });

            it('should add point on pathway line if selected object is pathway line and then select the new point', () => {
              selectedObject.groupType = AnnotationGroupType.pathway;
              selectedObject.type = AnnotationType.line;

              const point = { x: 1, y: 1 };
              const pathwayGroup = [{ id: 'test' }] as FabricPathwayAnnotation[];
              contextInfo.canvasClickPoint = point;
              contextInfo.groups = [pathwayGroup];

              (contextProcessor.canAddToRun as jest.Mock).mockReturnValue(true);

              const addedPoint = { id: 'new-point-id' } as FabricPathwayCircleAnnotation;
              jest
                .spyOn(annotationAddPointProcessor, 'addPointToLine')
                .mockReturnValue({ addedPoint, group: pathwayGroup });

              createComponent().onShowing(e);
              const item = component.items.find((x) => x.id === 'addToRunMenuItem');
              item.callback();

              expect(annotationAddPointProcessor.addPointToLine).toHaveBeenCalledWith(
                pathwayGroup,
                selectedObject,
                point
              );
              expect(annotationSaveProcessor.setPendingAnnotationGroups).toHaveBeenCalledWith(pathwayGroup);
              expect(sharedGraphicalTakeoffFacade.setSelectedAnnotations).toHaveBeenCalledWith([addedPoint.id]);
              expect(sharedGraphicalTakeoffFacade.activateAddToRunTool).toHaveBeenCalled();
            });

            it('should NOT display the "Add to Run" if the selected object doesn\'t support add to run', () => {
              (contextProcessor.canAddToRun as jest.Mock).mockReturnValue(false);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'addToRunMenuItem');
              expect(item).not.toBeDefined();
            });
          });

          describe('Include in/Exclude from Count', () => {
            it('should show the "Include in Count" item if the selected object supports include in count and the count state is false', () => {
              contextInfo.selectedObject.id = 'test-id';
              contextInfo.selectedObject.counted = false;
              (contextProcessor.canToggleIncludeInCount as any).mockReturnValue(true);

              const group = { id: 'test-group-id' } as AnnotationGroup;
              jest.spyOn(annotationsApi, 'scheduleAnnotationGroupUpdate').mockImplementationOnce((groupId, update) => {
                expect(groupId).toBe('test-group-id');
                update(group);
              });

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'includeInCountMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.includeInCount');

              item.callback();
              expect(annotationsApi.updateHelper.updateGroup_setCircleCounted).toHaveBeenCalledWith(
                group,
                ['test-id'],
                true
              );
            });

            it('should show the "Exclude from Count" item if the selected object supports exclude from count and the count state is true', () => {
              contextInfo.selectedObject.id = 'test-id';
              contextInfo.selectedObject.counted = true;
              (contextProcessor.canToggleIncludeInCount as any).mockReturnValue(true);

              const group = { id: 'test-group-id' } as AnnotationGroup;
              jest.spyOn(annotationsApi, 'scheduleAnnotationGroupUpdate').mockImplementationOnce((groupId, update) => {
                expect(groupId).toBe('test-group-id');
                update(group);
              });

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'includeInCountMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.excludeFromCount');

              item.callback();
              expect(annotationsApi.updateHelper.updateGroup_setCircleCounted).toHaveBeenCalledWith(
                group,
                ['test-id'],
                false
              );
            });
          });

          describe('Add Point To Line', () => {
            it('should show the "Add Point" item if the selected object supports add point', () => {
              selectedObject.groupType = 'groupType';
              selectedObject.groupId = 'test-group-Id';
              (contextProcessor.canAddPointToLine as any).mockReturnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'addPointMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.addPoint');
            });

            it('should NOT show the "Add point" item if the selected object doesn\'t support add point', () => {
              (contextProcessor.canAddPointToLine as any).mockReturnValue(false);

              createComponent().onShowing(e);

              expect(component.items.some((x) => x.id === 'addPointMenuItem')).toBe(false);
            });

            it('should call addPointToLine passing in the contextInfo on addPointMenuItem when addPoint is chosen', () => {
              const point = { x: 1, y: 1 };
              const group = [{ id: 'test' }] as FabricLengthTakeoffAnnotation[];
              contextInfo.canvasClickPoint = point;
              contextInfo.groups = [group];
              (contextProcessor.canAddPointToLine as any).mockReturnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'addPointMenuItem');
              item.callback();

              expect(annotationAddPointProcessor.addPointToLineAndSave).toHaveBeenCalledWith(
                group,
                selectedObject,
                point
              );
            });
          });

          describe('Split Annotations', () => {
            it('should show the "Split" item if the selected object supports split', () => {
              selectedObject.groupType = 'groupType';
              selectedObject.groupId = 'test-group-Id';
              (contextProcessor.canSplit as any).mockReturnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'splitMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.split');
            });

            it('should NOT show the "Split" item if the selected object doesn\'t support split', () => {
              (contextProcessor.canSplit as any).mockReturnValue(false);

              createComponent().onShowing(e);

              expect(component.items.some((x) => x.id === 'splitMenuItem')).toBe(false);
            });

            it('should NOT show the "Split" item if the feature flag is not enabled', () => {
              jest.spyOn(sharedGraphicalTakeoffFeatures, 'mergeSplit').mockImplementation(signal(false));
              (contextProcessor.canSplit as any).mockReturnValue(true);

              createComponent().onShowing(e);

              expect(component.items.some((x) => x.id === 'splitMenuItem')).toBe(false);
            });
            it('should call splitAnnotationGroup passing in the contextInfo on splitMenuItem when split is chosen', () => {
              (contextProcessor.canSplit as any).mockReturnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'splitMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.split');

              item.callback();

              expect(annotationSplitProcessor.splitAnnotationGroup).toHaveBeenCalledWith({
                objects: [{ id: 'test', lastContextMenuPointer: { x: 10, y: 20 } }],
                selectedObject: selectedObject,
              } as ContextInfo);
            });
          });

          describe('Merge Annotations', () => {
            it('should show the "Merge" item if the selected object supports merge', () => {
              (contextProcessor.canMerge as any).mockReturnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'mergeMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.merge');
            });

            it('should NOT show the "Merge" item if the selected object doesn\'t support merge', () => {
              (contextProcessor.canMerge as any).mockReturnValue(false);

              createComponent().onShowing(e);

              expect(component.items.some((x) => x.id === 'mergeMenuItem')).toBe(false);
            });

            it('should NOT show the "Merge" item if the feature flag is not enabled', () => {
              jest.spyOn(sharedGraphicalTakeoffFeatures, 'mergeSplit').mockImplementation(signal(false));
              (contextProcessor.canMerge as any).mockReturnValue(true);

              createComponent().onShowing(e);

              expect(component.items.some((x) => x.id === 'mergeMenuItem')).toBe(false);
            });

            it('should call activateMergeMode when merge is chosen', () => {
              contextInfo.selectedObject = { groupId: 'test-group-id' };
              (contextProcessor.canMerge as any).mockReturnValue(true);

              createComponent().onShowing(e);
              const item = component.items.find((x) => x.id === 'mergeMenuItem');
              item.callback();

              expect(annotationMergeProcessor.startMerge).toHaveBeenCalledWith(contextInfo.selectedObject);
            });
          });

          describe('Delete', () => {
            it('should not show the "Delete" item if the activeRun is in progress', () => {
              (contextProcessor.canDelete as any).mockReturnValue(false);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'deleteAnnotationMenuItem');
              expect(item).toBeUndefined();

              expect(annotationDeleteProcessor.deleteActiveObjects).not.toHaveBeenCalled();
            });

            it('should show the "Delete" item if the activeRun is not in progress', () => {
              (contextProcessor.canDelete as any).mockReturnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'deleteAnnotationMenuItem');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.deleteAnnotation');

              item.callback();

              expect(annotationDeleteProcessor.deleteActiveObjects).toHaveBeenCalledWith();
            });
          });

          describe('Copy', () => {
            it('should show the "Copy" item if the selected object can be copy', () => {
              jest.spyOn(contextProcessor, 'canCopy').mockReturnValue({
                visible: true,
                disabled: false,
              });

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'copyMenuItem');
              expect(item).toBeDefined();
              expect(item.disabled).toBeFalsy();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.copy');

              item.callback();
              expect(sharedGraphicalTakeoffFacade.copy).toHaveBeenCalledWith();
            });

            it('should show disabled "Copy" item if selected object can\'t copy', () => {
              (contextProcessor.canAddToRun as jest.Mock).mockReturnValue(true);
              jest.spyOn(contextProcessor, 'canCopy').mockReturnValue({
                visible: true,
                disabled: true,
              });

              createComponent().onShowing(e);

              const copyItem = component.items.find((x) => x.id === 'copyMenuItem');
              expect(copyItem).toBeDefined();
              expect(copyItem.disabled).toBeTruthy();
              expect(copyItem.bottomDivider).toBeFalsy();
              expect(copyItem.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.copy');

              copyItem.callback();
              expect(sharedGraphicalTakeoffFacade.copy).toHaveBeenCalledWith();

              const addToRunItem = component.items.find((x) => x.id === 'addToRunMenuItem');
              expect(addToRunItem).toBeDefined();
              expect(addToRunItem.disabled).toBeFalsy();
              expect(addToRunItem.bottomDivider).toBeTruthy();
            });
          });

          describe('Paste', () => {
            it('should not show the "Paste" item if is selected object', () => {
              (contextProcessor.canPaste as any).mockReturnValue(false);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'pasteMenuItem');
              expect(item).toBeUndefined();

              expect(sharedGraphicalTakeoffFacade.paste).not.toHaveBeenCalled();
            });
          });

          describe('Find in measurement summary', () => {
            describe('if in-app summary feature is enabled', () => {
              beforeEach(() => {
                jest.spyOn(measurementsFeatures, 'inAppSummary').mockImplementation(signal(true));
              });

              it('should show the Find in measurement summary item', () => {
                (contextProcessor.canFindInMeasurementSummary as jest.Mock).mockReturnValue(true);

                createComponent().onShowing(e);

                const item = component.items.find((x) => x.id === 'findInMeasurementSummaryMenuItem');
                expect(item).toBeDefined();
                expect(item.disabled).toBeFalse();
                expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.findInMeasurementSummary');
                expect(measurementsApi.findInSummary).not.toHaveBeenCalled();
              });

              it(`should show disabled the Find in measurement summary item  if measurementApi.isOpen is false`, () => {
                measurementsApi.isSummaryOpen = signal(false);

                (contextProcessor.canFindInMeasurementSummary as jest.Mock).mockReturnValue(true);

                createComponent().onShowing(e);

                const item = component.items.find((x) => x.id === 'findInMeasurementSummaryMenuItem');
                expect(item).toBeDefined();
                expect(item.disabled).toBeTrue();
                expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.findInMeasurementSummary');
                expect(measurementsApi.findInSummary).not.toHaveBeenCalled();
              });

              it('should call findInSummary when findInMeasurementSummaryMenuItem is clicked for non multi-page annotation', () => {
                measurementsApi.isSummaryOpen = signal(true);

                (contextProcessor.canFindInMeasurementSummary as jest.Mock).mockReturnValue(true);
                contextInfo.selectedObject = { groupId: 'test-group-id' };
                createComponent().onShowing(e);

                const item = component.items.find((x) => x.id === 'findInMeasurementSummaryMenuItem');
                item.callback();

                expect(measurementsApi.findInSummary).toHaveBeenCalledExactlyOnceWith('test-group-id');
              });

              it('should call findInSummary when findInMeasurementSummaryMenuItem is clicked for multi-page annotation', () => {
                measurementsApi.isSummaryOpen = signal(true);

                (contextProcessor.canFindInMeasurementSummary as jest.Mock).mockReturnValue(true);
                contextInfo.selectedObject = { multiPageId: 'multi-Page-Id', groupId: 'test-group-id' };

                createComponent().onShowing(e);

                const item = component.items.find((x) => x.id === 'findInMeasurementSummaryMenuItem');
                item.callback();

                expect(measurementsApi.findInSummary).toHaveBeenCalledExactlyOnceWith('multi-Page-Id');
              });
            });

            describe('if in-app summary feature is disabled', () => {
              beforeEach(() => {
                jest.spyOn(measurementsFeatures, 'inAppSummary').mockImplementation(signal(false));
              });

              it(`should NOT show the Find in measurement summary item`, () => {
                (contextProcessor.canFindInMeasurementSummary as jest.Mock).mockReturnValue(false);

                createComponent().onShowing(e);

                const item = component.items.find((x) => x.id === 'findInMeasurementSummaryMenuItem');
                expect(item).toBeUndefined();
              });
            });
          });

          describe('Connect to Endpoints', () => {
            it('should not add the "Connect to Endpoints" item if canConnectToEndpoint is false', () => {
              jest.spyOn(contextProcessor, 'canConnectToEndpoint').mockReturnValue(false);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'connectToEndpoint');
              expect(item).toBeUndefined();
            });

            it('should show enabled "Connect to Endpoints" item with submenu when no endpoints exist', () => {
              jest.spyOn(contextProcessor, 'canConnectToEndpoint').mockReturnValue(true);

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'connectToEndpoint');
              expect(item).toBeDefined();
              expect(item.disabled).toBeFalsy();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.connectToEndpoint');
              expect(item.items.length).toBe(2);

              const submenuItems: ContextMenuItem[] = item.items as ContextMenuItem[];
              expect(submenuItems[0]).toEqual({
                id: 'selectOnDrawing',
                text: 'sharedGraphicalTakeoffFeature.contextMenu.submenu.selectOnDrawing',
                iconClass: 'select-icon',
                disabled: true,
                callback: expect.any(Function),
              });
              expect(submenuItems[1]).toEqual({
                id: 'newEndpoint',
                text: 'sharedGraphicalTakeoffFeature.contextMenu.submenu.newEndpoint',
                iconClass: 'new-endpoint-icon',
                callback: expect.any(Function),
              });
            });

            it('should activate create new endpoint when newEndpoint is clicked and no endpoints exist', () => {
              jest.spyOn(contextProcessor, 'canConnectToEndpoint').mockReturnValue(true);
              contextInfo.objects = [
                { id: 'selectedObjectId1', lastContextMenuPointer: { x: 0, y: 0 } } as FabricObject,
              ];

              createComponent().onShowing(e);
              const item = component.items.find((x) => x.id === 'connectToEndpoint');
              const newEndpointItem = item.items.find((subItem) => subItem.id === 'newEndpoint');
              expect(newEndpointItem).toBeDefined();

              newEndpointItem.callback();
              expect(sharedGraphicalTakeoffFacade.activateCreateEndpointOnDrawing).toHaveBeenCalledWith([
                'selectedObjectId1',
              ]);
            });

            it('should show enabled Connect to Endpoints item and sub-items when exist endpoints', () => {
              jest.spyOn(contextProcessor, 'canConnectToEndpoint').mockReturnValue(true);
              const endPoints: AnnotationEndpoint[] = [
                { annotationId: 'annotationId1', name: 'endpoint-name1' },
                { annotationId: 'annotationId2', name: 'endpoint-name2' },
              ];
              jest.spyOn(sharedGraphicalTakeoffFacade, 'endPoints').mockImplementation(signal(endPoints));

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'connectToEndpoint');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.connectToEndpoint');
              expect(item.items.length).toBe(5);

              const submenuItems: ContextMenuItem[] = item.items as ContextMenuItem[];

              expect(submenuItems[0]).toEqual({
                id: 'endpointsSubHeader',
                text: 'sharedGraphicalTakeoffFeature.contextMenu.submenu.endpoints',
                isHeader: true,
                disabled: true,
              });
              expect(submenuItems[1]).toEqual({
                callback: expect.any(Function),
                id: 'connectToEndpoint-annotationId1',
                text: 'endpoint-name1',
              });
              expect(submenuItems[2]).toEqual({
                callback: expect.any(Function),
                id: 'connectToEndpoint-annotationId2',
                text: 'endpoint-name2',
                bottomDivider: true,
              } as ContextMenuItem);
              expect(submenuItems[3]).toEqual({
                id: 'selectOnDrawing',
                text: 'sharedGraphicalTakeoffFeature.contextMenu.submenu.selectOnDrawing',
                iconClass: 'select-icon',
                disabled: false,
                callback: expect.any(Function),
              });
              expect(submenuItems[4]).toEqual({
                id: 'newEndpoint',
                text: 'sharedGraphicalTakeoffFeature.contextMenu.submenu.newEndpoint',
                iconClass: 'new-endpoint-icon',
                callback: expect.any(Function),
              });
            });

            it('should activate select endpoint mode when selectOnDrawing is clicked', () => {
              jest.spyOn(contextProcessor, 'canConnectToEndpoint').mockReturnValue(true);
              jest
                .spyOn(sharedGraphicalTakeoffFacade, 'endPoints')
                .mockImplementation(signal([{ annotationId: 'endpointId', name: 'endpointName' }]));
              contextInfo.objects = [
                { id: 'selectedObjectId1', lastContextMenuPointer: { x: 10, y: 20 } } as FabricObject,
                { id: 'selectedObjectId2' } as FabricObject,
              ];

              createComponent().onShowing(e);
              const item = component.items.find((x) => x.id === 'connectToEndpoint');
              expect(item).toBeDefined();

              const selectOnDrawingItem = item.items.find((subItem) => subItem.id === 'selectOnDrawing');
              expect(selectOnDrawingItem).toBeDefined();

              selectOnDrawingItem.callback();
              expect(sharedGraphicalTakeoffFacade.activateSelectEndpointMode).toHaveBeenCalledWith([
                'selectedObjectId1',
                'selectedObjectId2',
              ]);
            });

            it('should activate create new endpoint mode when newEndpoint is clicked', () => {
              jest.spyOn(contextProcessor, 'canConnectToEndpoint').mockReturnValue(true);
              jest
                .spyOn(sharedGraphicalTakeoffFacade, 'endPoints')
                .mockImplementation(signal([{ annotationId: 'endpointId', name: 'endpointName' }]));
              contextInfo.objects = [
                { id: 'selectedObjectId1', lastContextMenuPointer: { x: 10, y: 20 } } as FabricObject,
                { id: 'selectedObjectId2' } as FabricObject,
              ];

              createComponent().onShowing(e);
              const item = component.items.find((x) => x.id === 'connectToEndpoint');
              expect(item).toBeDefined();

              const newEndpointItem = item.items.find((subItem) => subItem.id === 'newEndpoint');
              expect(newEndpointItem).toBeDefined();

              newEndpointItem.callback();
              expect(sharedGraphicalTakeoffFacade.activateCreateEndpointOnDrawing).toHaveBeenCalledWith([
                'selectedObjectId1',
                'selectedObjectId2',
              ]);
            });

            it('should exclude the selected endpoints from the submenu items', () => {
              jest.spyOn(contextProcessor, 'canConnectToEndpoint').mockReturnValue(true);
              const endPoints: AnnotationEndpoint[] = [
                { annotationId: 'annotationId1', name: 'endpoint-name1' },
                { annotationId: 'test-selected-object-id2', name: 'endpoint-name2' },
                { annotationId: 'annotationId3', name: 'endpoint-name3' },
                { annotationId: 'test-selected-object-id4', name: 'endpoint-name4' },
              ];
              jest.spyOn(sharedGraphicalTakeoffFacade, 'endPoints').mockImplementation(signal(endPoints));

              contextInfo.objects = [
                { id: 'test-selected-object-id2', lastContextMenuPointer: { x: 10, y: 20 } } as FabricObject,
                { id: 'test-selected-object-id4' } as FabricObject,
              ];

              createComponent().onShowing(e);

              const item = component.items.find((x) => x.id === 'connectToEndpoint');
              expect(item).toBeDefined();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.connectToEndpoint');
              expect(item.items.length).toBe(5);

              expect(
                item.items.some(
                  (subItem: ContextMenuItem) => subItem.id === 'connectToEndpoint-test-selected-object-id2'
                )
              ).toBe(false);
              expect(
                item.items.some(
                  (subItem: ContextMenuItem) => subItem.id === 'connectToEndpoint-test-selected-object-id4'
                )
              ).toBe(false);
              expect(
                item.items.some((subItem: ContextMenuItem) => subItem.id === 'connectToEndpoint-annotationId1')
              ).toBe(true);
              expect(
                item.items.some((subItem: ContextMenuItem) => subItem.id === 'connectToEndpoint-annotationId3')
              ).toBe(true);
            });

            it('should show enabled Connect to Endpoints item with submenu when all endpoints are selected', () => {
              jest.spyOn(contextProcessor, 'canConnectToEndpoint').mockReturnValue(true);
              const endPoints: AnnotationEndpoint[] = [
                { annotationId: 'test-selected-object-id1', name: 'endpoint-name1' },
                { annotationId: 'test-selected-object-id2', name: 'endpoint-name2' },
              ];
              jest.spyOn(sharedGraphicalTakeoffFacade, 'endPoints').mockImplementation(signal(endPoints));
              contextInfo.objects = [
                { id: 'test-selected-object-id1' } as FabricObject,
                { id: 'test-selected-object-id2' } as FabricObject,
              ];
              createComponent().onShowing(e);
              const item = component.items.find((x) => x.id === 'connectToEndpoint');
              expect(item).toBeDefined();
              expect(item.disabled).toBeFalsy();
              expect(item.text).toBe('sharedGraphicalTakeoffFeature.contextMenu.connectToEndpoint');
              expect(item.items.length).toBe(2);

              const submenuItems: ContextMenuItem[] = item.items as ContextMenuItem[];
              expect(submenuItems[0]).toEqual({
                id: 'selectOnDrawing',
                text: 'sharedGraphicalTakeoffFeature.contextMenu.submenu.selectOnDrawing',
                iconClass: 'select-icon',
                disabled: true,
                callback: expect.any(Function),
              });
              expect(submenuItems[1]).toEqual({
                id: 'newEndpoint',
                text: 'sharedGraphicalTakeoffFeature.contextMenu.submenu.newEndpoint',
                iconClass: 'new-endpoint-icon',
                callback: expect.any(Function),
              });
            });

            it('should connect the selected objects to endpoint', () => {
              jest.spyOn(contextProcessor, 'canConnectToEndpoint').mockReturnValue(true);
              jest.spyOn(sharedGraphicalTakeoffFacade, 'endPoints').mockImplementation(
                signal([
                  { annotationId: 'endpointId', name: 'endpointName' },
                  { annotationId: 'otherEndpointId', name: 'otherEndpointName' },
                ])
              );
              const lastContextMenuPointer = { x: 10, y: 20 };
              contextInfo.objects = [
                { id: 'otherEndpointId', lastContextMenuPointer } as FabricObject,
                { id: 'countId' } as FabricObject,
              ];

              createComponent().onShowing(e);
              const item = component.items.find((x) => x.id === 'connectToEndpoint');
              expect(item).toBeDefined();

              const endpointItem = item.items.find((subItem) => subItem.id === 'connectToEndpoint-endpointId');

              endpointItem.callback();
              expect(autoBranchingManager.connectPointsToEndpoint).toHaveBeenCalledWith(
                ['otherEndpointId', 'countId'],
                'endpointId',
                lastContextMenuPointer
              );
            });
          });
        });
      });
    });
  });
  describe('onItemClick()', () => {
    it('should call the item callback', () => {
      const callback = jest.fn();
      createComponent().onItemClick({
        itemData: {
          id: '',
          text: '',
          callback,
        },
      });
      expect(callback).toHaveBeenCalled();
    });

    it('should enable listening to canvas keyboard events', () => {
      createComponent().onItemClick({
        itemData: {
          id: '',
          text: '',
          callback: () => {},
        },
      });
      expect(keyboardEventsHandler.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(true);
    });
  });
});
