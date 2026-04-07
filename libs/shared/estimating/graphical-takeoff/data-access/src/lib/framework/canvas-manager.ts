import { Injectable, computed, effect, inject } from '@angular/core';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupType,
  CalibrationKnownLength,
  CircleStyle,
  CountTakeoffAnnotation,
  DrawingCompareConfig,
  ImageName,
  LATEST_ANNOTATION_VERSION,
  OrderDirection,
  SCALE_TO_BE_CALIBRATED_ID,
  WorkspaceDetailScale,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, getStyleOpacity } from '@hcworkspace/shared/estimating/annotations/util';
import {
  Count,
  MatchExtended,
  ResultsToDraw,
  SecondarySearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasToolSource,
  DrawingViewport,
  FabricAnnotation,
  FabricAutoCountTakeoffAnnotation,
  FabricNoteAnnotation,
  FabricReviewCircle,
  MODES,
  MiscFabricGroupType,
  Viewport,
  patternSearchToolName,
  scaleCalibrationToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoService } from '@jsverse/transloco';
import { fabric } from 'fabric';
import { BehaviorSubject, Subject, combineLatest, firstValueFrom } from 'rxjs';
import { distinctUntilChanged, filter, map } from 'rxjs/operators';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { ColorUtilities } from '../utils/color-utilities';
import ActiveCanvas from './+state/active-canvas';
import ActiveUser from './+state/active-user';
import Config from './config/config';
import Constants, { REVIEW_COLOR } from './config/constants';
import { StyleConstants } from './config/style-constants';
import { AnnotationObjectLoader } from './core/annotation-object.loader';
import { AnnotationSaveProcessor } from './core/annotation-save-processor';
import Calculate from './core/calculate';
import { CanvasBackgroundManager } from './core/canvas-background.manager';
import Connection from './core/connection';
import Decoration from './core/decoration';
import { DrawingCompareProcessor } from './core/drawing-compare.processor';
import { FabricAnnotationConverter } from './core/fabric-annotation-converter';
import { ObjectFactory } from './core/object-factory';
import Selector from './core/selector';
import Utilities from './core/utilities';
import { ObjectUtils } from './core/utilities.object';
import { PatternUtils } from './core/utilities.pattern';
import { PolarUtils } from './core/utilities.polar';
import WorkspaceUtil from './core/utilities.workspace';
import CursorEventsHandler from './events/cursor-events.handler';
import { KeyboardEventsHandler } from './events/keyboard-events.handler';
import { ManualAlignKeyboardEventsHandler } from './events/manual-align-keyboard-events.handler';
import ObjectEventsHandler from './events/object-events.handler';
import PanZoomEventsHandler from './events/pan-zoom-events.handler';
import { TouchEventsHandler } from './events/touch-events.handler';
import { TouchPanZoomEventsHandler } from './events/touch-pan-zoom-events.handler';
import { PositionSettings } from './extensions/fabric.extensions.mep-canvas';
import { FabricExtensionsService } from './extensions/fabric.extensions.service';
import { CanvasToolHandlersProvider } from './tools/canvas-tool-handlers.provider';
import { CanvasToolsHandler } from './tools/tools.handler';
import { RequestUtils } from './utils/request-utils';

export const LOAD_DRAWING_REQUEST_TAG = 'CanvasManager.loadDrawing';
@Injectable({
  providedIn: 'root',
})
export class CanvasManager {
  private readonly annotationObjectInfo = inject(AnnotationObjectInfo);
  private readonly annotationObjectLoader = inject(AnnotationObjectLoader);
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly annotationSaveProcessor = inject(AnnotationSaveProcessor);
  private readonly annotationStylesApi = inject(AnnotationStylesApi);
  private readonly calculate = inject(Calculate);
  private readonly canvasBackgroundManager = inject(CanvasBackgroundManager);
  private readonly canvasToolHandlersProvider = inject(CanvasToolHandlersProvider);
  private readonly canvasToolsHandler = inject(CanvasToolsHandler);
  private readonly connection = inject(Connection);
  private readonly cursorEventsHandler = inject(CursorEventsHandler);
  private readonly decoration = inject(Decoration);
  private readonly dialogService = inject(MepDialogService);
  private readonly drawingCompareProcessor = inject(DrawingCompareProcessor);
  private readonly drawingsApi = inject(DrawingsApi);
  private readonly fabricAnnotationConverter = inject(FabricAnnotationConverter);
  private readonly keyboardEventsHandler = inject(KeyboardEventsHandler);
  private readonly manualAlignKeyboardEventsHandler = inject(ManualAlignKeyboardEventsHandler);
  private readonly logger = inject(Logger);
  private readonly objectEventsHandler = inject(ObjectEventsHandler);
  private readonly objectFactory = inject(ObjectFactory);
  private readonly panZoomEventsHandler = inject(PanZoomEventsHandler);
  private readonly patternUtils = inject(PatternUtils);
  private readonly requestUtils = inject(RequestUtils);
  private readonly sharedGraphicalTakeoffFacade = inject(SharedGraphicalTakeoffFacade);
  private readonly sharedGraphicalTakeoffFeatures = inject(SharedGraphicalTakeoffFeatures);
  private readonly sharedUserCompanySettingsApi = inject(SharedUserCompanySettingsApi);
  private readonly touchEventsHandler = inject(TouchEventsHandler);
  private readonly touchPanZoomEventsHandler = inject(TouchPanZoomEventsHandler);
  private readonly translocoService = inject(TranslocoService);
  private readonly utilities = inject(Utilities);
  private readonly workspaceUtil = inject(WorkspaceUtil);

  private readonly activeOverlayColorSubject$ = new BehaviorSubject<string>(null);

  /** Emits the manual-align overlay image's offset from canvas center, rotation angle, width, and height. Null when not in manual align mode. */
  private readonly manualAlignTransformSubject$ = new BehaviorSubject<{ offsetX: number; offsetY: number; rotation: number; width: number; height: number } | null>(null);
  readonly manualAlignTransform$ = this.manualAlignTransformSubject$.asObservable();

  private readonly backgroundFilterFunc$ = this.activeOverlayColorSubject$.pipe(
    distinctUntilChanged(),
    map((overlayColor) => {
      return overlayColor
        ? (image: fabric.Image) => {
            ActiveCanvas.removeImageColorFilters(image);
            ActiveCanvas.applyColorToImage(image, overlayColor);
          }
        : (image: fabric.Image) => {
            ActiveCanvas.removeImageColorFilters(image);
          };
    })
  );

  private nextViewport: Viewport;
  private ACTIVE_DRAWING_DEFAULT_OVERLAY_COLOR = '#A10000';
  private OVERLAY_IMAGE_DEFAULT_OVERLAY_COLOR = '#012394';
  private ACTIVE_DRAWING_DEFAULT_OVERLAY_OPACITY = 1.0;
  private OVERLAY_IMAGE_DEFAULT_OVERLAY_OPACITY = 1.0;
  private unsubscribe$ = new Subject<void>();
  private manualAlignInitialTransform: number[] | null = null;
  private manualAlignImage: fabric.Image | null = null;

  constructor() {
    inject(FabricExtensionsService).initialize();

    effect(() => {
      const tool = this.sharedGraphicalTakeoffFacade.canvasTool();
      const secondarySearchArea =
        tool?.name === patternSearchToolName && tool.source === CanvasToolSource.autoCountSearch
          ? tool.secondarySearchArea
          : undefined;
      if (secondarySearchArea) {
        this.panAndZoomToSecondarySearchArea(secondarySearchArea);
      }
    });

    effect(() => {
      const toolActive = Boolean(this.sharedGraphicalTakeoffFacade.canvasTool());
      if (toolActive) {
        this.clearSelection();
      }
    });

    effect(() => {
      this.sharedGraphicalTakeoffFacade.canvasTool(); // value not used; reset selection on any tool change

      this.setAllObjectsSelectionBehavior();
    });

    effect(() => {
      PolarUtils.polarMode = this.sharedUserCompanySettingsApi.canvasSettings().polarModeEnabled;
    });

    effect(() => {
      Config.showPointText = this.sharedGraphicalTakeoffFacade.pointText();

      const objects = ActiveCanvas.canvas?.getObjects();
      if (objects?.length > 0) {
        this.bindObjectDecorations();
        ActiveCanvas.canvas.requestRenderAll();
      }
    });

    const toolIsFreehandHighlighter = computed(
      () => this.sharedGraphicalTakeoffFacade.canvasTool()?.name === AnnotationGroupType.freehandHighlighter
    );
    const toolIsPen = computed(() => this.sharedGraphicalTakeoffFacade.canvasTool()?.name === AnnotationGroupType.pen);

    effect(() => {
      if (this.sharedGraphicalTakeoffFacade.isInitializedCanvasManager()) {
        ActiveCanvas.foregroundCanvas.isDrawingMode =
          this.sharedGraphicalTakeoffFacade.canvasMode() !== MODES.pan && (toolIsPen() || toolIsFreehandHighlighter());
      }
    });

    effect(() => {
      if (this.sharedGraphicalTakeoffFacade.isInitializedCanvasManager()) {
        const style = this.annotationStylesApi.activeStyle();

        ActiveCanvas.foregroundCanvas.freeDrawingBrush.color = ColorUtilities.convertHexToRGBA(
          toolIsFreehandHighlighter() ? style.highlighterColor : style.lineColor,
          toolIsFreehandHighlighter()
            ? StyleConstants.STYLE_OPTIONS.highlighterOpacity
            : StyleConstants.STYLE_OPTIONS.penOpacity
        );
        ActiveCanvas.foregroundCanvas.freeDrawingBrush.width = toolIsFreehandHighlighter()
          ? style.highlighterWidth
          : style.strokeWidth;
      }
    });
  }

  restoreAnnotationGroup(annotationGroup: AnnotationGroup) {
    const groupId = annotationGroup.id;

    let objectsGroup = this.utilities.selectObjectsByGroup(groupId) as FabricAnnotation[];
    if (objectsGroup.length < 1) {
      this.annotationObjectLoader.load([annotationGroup], {
        canvas: ActiveCanvas.canvas,
        clearCanvas: false,
      });
      objectsGroup = this.utilities.selectObjectsByGroup(groupId) as FabricAnnotation[];
      this.bindConnectedObjects();
      this.bindObjectDecorations();
    }

    this.selectObjectsByIds(objectsGroup.map((x) => x.id));

    this.keyboardEventsHandler.toggleListeningToKeyboardEvents(true);

    ActiveCanvas.canvas.requestRenderAll();
  }

  bindConnectedObjects(objs: any[] = null) {
    const objects = objs ? objs : ActiveCanvas.canvas.getObjects();
    this.connection.bindConnectedObjects(objects);
  }

  bindObjectDecorations() {
    this.decoration.bindObjectDecorations(
      ActiveCanvas.canvas.getObjects(),
      this.sharedGraphicalTakeoffFacade.loadedDrawingScale()
    );
  }

  init(options: {
    canvasId: string;
    activeUserId: string;
    activeUserName: string;
    snapAngles: number[];
    detached: boolean;
    polarCountEnabled?: boolean;
    showVerticalLengths?: Decoration['showVerticalLengths'];
    showHorizontalLengths?: Decoration['showHorizontalLengths'];
    perimeterText: string;
    areaText: string;
    stickyNoteText: string;
    maxZoomLevel?: number;
  }) {
    if (options.canvasId === null) {
      this.logger.log('error no canvas id provided');
      return;
    }

    ActiveCanvas.backgroundCanvas = new fabric.MepCanvas('backgroundCanvas');

    const canvasOptions: fabric.ICanvasOptions = {
      renderOnAddRemove: false,
      enableRetinaScaling: false,
      skipOffscreen: true,
      centeredRotation: true,
      fireRightClick: true,
      fireMiddleClick: true,
      selection: true,
      selectionFullyContained: true,
      selectionKey: 'ctrlKey',
    };
    ActiveCanvas.canvas = new fabric.MepCanvas(options.canvasId, canvasOptions);

    const foregroundCanvasOptions = Object.assign({}, canvasOptions, {
      skipTargetFind: true,
      selection: false,
    });
    ActiveCanvas.foregroundCanvas = new fabric.MepCanvas('foregroundCanvas', foregroundCanvasOptions);

    //moving all these to config
    ActiveUser.user.id = options.activeUserId;
    ActiveUser.user.name = options.activeUserName;
    Config.snapAngles = options.snapAngles;
    this.decoration.showVerticalLengths = options.showVerticalLengths;
    this.decoration.showHorizontalLengths = options.showHorizontalLengths;
    PolarUtils.polarCountEnabled = Boolean(options.polarCountEnabled);

    //text
    Config.perimeter = options.perimeterText;
    Config.area = options.areaText;
    ActiveCanvas.stickyNoteText = options.stickyNoteText;

    ActiveCanvas.detached = options.detached;
    ActiveCanvas.canvas.stateful = false;

    Config.MAX_ZOOM_LEVEL = options.maxZoomLevel || Config.MAX_ZOOM_LEVEL;

    //events
    this.objectEventsHandler.bindObjectEvents();
    this.keyboardEventsHandler.bindDocumentEvents();
    this.cursorEventsHandler.bindCursorEvents();
    if (this.sharedGraphicalTakeoffFeatures.touch()) {
      this.touchEventsHandler.bindTouchLongPressContextMenu();
      this.touchPanZoomEventsHandler.bindTouchPanZoomEvents();
    } else {
      this.panZoomEventsHandler.bindPanZoomEvents();
    }

    this.bindTools();

    this.endRun(false);

    // reset texture size to default value in case was modified during drawing compare, etc
    this.setTextureSize(2048);

    this.canvasBackgroundManager.preferredRenderingMode$ = combineLatest([
      ActiveCanvas.zoom$,
      this.activeOverlayColorSubject$,
      this.drawingsApi.isReviewingPages$,
    ]).pipe(
      map(([zoom, overlay, reviewingPages]) => {
        // for now, we don't use PDF rendering when showing drawing overlays
        return zoom > 1 && !overlay && !reviewingPages ? 'pdf' : 'default';
      }),
      distinctUntilChanged<'pdf' | 'default'>()
    );

    this.canvasBackgroundManager.viewport$ = ActiveCanvas.position$.pipe(
      map((position) => ({
        scale: position.scale,
        left: position.x + Config.DEFAULT_CENTER_LEFT * position.scale,
        top: position.y + Config.DEFAULT_CENTER_TOP * position.scale,
        width: position.width,
        height: position.height,
        origin: 'center',
        xOrientation: 'right-to-left',
        yOrientation: 'bottom-to-top',
      }))
    );
    this.canvasBackgroundManager.afterDefaultImageLoadedCallback$ = this.backgroundFilterFunc$;

    this.sharedGraphicalTakeoffFacade.toggleIsInitializedCanvasManager(true);

    return true;
  }

  private bindTools() {
    this.canvasToolsHandler.bindTools(
      ActiveCanvas.foregroundCanvas,
      this.canvasToolHandlersProvider.getForegroundCanvasToolHandlers()
    );
    this.canvasToolsHandler.bindTools(ActiveCanvas.canvas, this.canvasToolHandlersProvider.getMainCanvasToolHandlers());
  }

  teardown() {
    this.unsubscribe$.next();

    ActiveCanvas.disposeFilterBackend();

    this.sharedGraphicalTakeoffFacade.toggleIsCanvasViewportSet(false);
    this.sharedGraphicalTakeoffFacade.toggleIsInitializedCanvasManager(false);

    this.sharedGraphicalTakeoffFacade.setLoadedDrawing(null);

    this.manualAlignInitialTransform = null;
    this.manualAlignImage = null;

    this.cancelRun(false);
    ActiveCanvas.canvas?.discardActiveObject();

    this.canvasBackgroundManager.reset();
    this.activeOverlayColorSubject$.next(null);

    ActiveCanvas.dispose();

    this.keyboardEventsHandler.unbindDocumentEvents();
  }

  setElevation(elevationValue: number) {
    ActiveCanvas.canvas.fire(Constants.EVENTS.setElevation, { elevation: elevationValue });
    ActiveCanvas.foregroundCanvas.fire(Constants.EVENTS.setElevation, { elevation: elevationValue });
  }

  setManualAlignStep(step: ManualAlignStep) {
    ActiveCanvas.manualAlignStep = step;
  }

  setDrawingView(drawingViewport: DrawingViewport) {
    if (this.sharedGraphicalTakeoffFacade.loadedDrawingId() !== drawingViewport.drawingId) {
      this.nextViewport = drawingViewport.viewport; // When the drawing has finished loading, this view will be applied
    } else {
      this.setView(drawingViewport.viewport);
    }
  }

  setView(viewport: Viewport) {
    ActiveCanvas.setPosition({ scale: viewport.a, x: viewport.tx, y: viewport.ty });
  }

  /**
   * Zooms out slightly and pans the viewport so the image is centered in the space
   * to the right of a floating panel (e.g. the overlay controls panel in drawing compare).
   *
   * @param panelWidth Total pixel width of the panel (including any margin) that overlaps the left side of the canvas.
   * @param zoomFactor Fraction to multiply the current fit-zoom by (e.g. 0.80 = zoom out 20%). Defaults to 0.80.
   */
  adjustViewportForPanel(panelWidth: number, zoomFactor = 0.80): void {
    const canvas = ActiveCanvas.backgroundCanvas;
    if (!canvas) {
      return;
    }

    const currentZoom = canvas.getZoom();
    const centerX = canvas.getWidth() / 2;
    const centerY = canvas.getHeight() / 2;

    // Zoom out from the canvas center so the image shrinks symmetrically, revealing the background around it.
    ActiveCanvas.zoomToPoint(new fabric.Point(centerX, centerY), currentZoom * zoomFactor);

    // Shift the image to the right so it is centered in the space that is not covered by the panel.
    ActiveCanvas.relativePan(new fabric.Point(panelWidth / 2, 0));
  }

  setViewport(viewport: { width: number; height: number }) {
    this.sharedGraphicalTakeoffFacade.whenCanvasManagerIsInitialized(() => {
      this.forEachCanvas((canvas) => {
        canvas.setDimensions({ width: viewport.width, height: viewport.height });
      });
      this.sharedGraphicalTakeoffFacade.toggleIsCanvasViewportSet(true);
    });
  }

  private forEachCanvas(func: (canvas: fabric.MepCanvas) => void) {
    func(ActiveCanvas.backgroundCanvas);
    func(ActiveCanvas.canvas);
    func(ActiveCanvas.foregroundCanvas);
  }

  async loadDrawing(drawing: Drawing) {
    await this.requestUtils.honorMostRecent(LOAD_DRAWING_REQUEST_TAG, () => this._loadDrawing(drawing));
  }

  private async _loadDrawing(drawing: Drawing) {
    if (!drawing) {
      return;
    }

    const backgroundSource = {
      pdfPath: drawing.pdfPath,
      pngPath: drawing.pngPath,
      svgPath: drawing.imagePath,
      rotation: drawing.rotation || 0,
      transformMatrix: drawing.transformMatrix,
    };
    const backgroundLoaded = await this.canvasBackgroundManager.loadBackground(backgroundSource);

    this.sharedGraphicalTakeoffFacade.setLoadedDrawing(drawing);

    if (backgroundLoaded) {
      if (this.nextViewport) {
        this.setView(this.nextViewport);
        this.nextViewport = null;
      } else {
        ActiveCanvas.fitToViewport();
      }
    }

    this.tryContinueMultiPageRun(drawing);
  }

  private tryContinueMultiPageRun(selectedDrawing: Drawing) {
    const multiPageRunInfo = this.sharedGraphicalTakeoffFacade.multiPageRunInfo();
    if (multiPageRunInfo && selectedDrawing.id !== multiPageRunInfo.revisionId) {
      this.annotationsApi.resetCurrentAnnotationGroup();
      switch (multiPageRunInfo.groupType) {
        case AnnotationGroupType.manualCountTakeoff: {
          this.sharedGraphicalTakeoffFacade.setCanvasTool({ name: AnnotationGroupType.manualCountTakeoff }, false);
          break;
        }
        case AnnotationGroupType.lengthTakeoff: {
          this.sharedGraphicalTakeoffFacade.setCanvasTool({ name: AnnotationGroupType.lengthTakeoff }, false);
          break;
        }
      }
    }
  }

  activateManualAlignmentMode() {
    this.setManualAlignStep(ManualAlignStep.step1);
    this.drawingCompareProcessor.hideImage(ImageName.revised);
    const originalImage = this.drawingCompareProcessor.getImageObject(ImageName.original);
    originalImage.top = 0;
    originalImage.left = 0;
    originalImage.originX = 'center';
    originalImage.originY = 'center';
    ActiveCanvas.fitImageToViewport(originalImage);
  }

  activateStep2ManualAlignmentMode() {
    this.setManualAlignStep(ManualAlignStep.step2);
    this.drawingCompareProcessor.hideAnnotations(ManualAlignStep.step1);
    this.drawingCompareProcessor.hideImage(ImageName.original);
    const revisedImage = this.drawingCompareProcessor.resetRevisedImage();
    revisedImage.top = 0;
    revisedImage.left = 0;
    revisedImage.originX = 'center';
    revisedImage.originY = 'center';

    ActiveCanvas.fitImageToViewport(revisedImage);
    this.drawingCompareProcessor.addImageToCanvas(revisedImage);
  }

  setBackgroundImageColor(color: string) {
    this.activeOverlayColorSubject$.next(color);
  }

  resetDrawingCompare() {
    this.drawingCompareProcessor.removeAllAnnotations();
    this.drawingCompareProcessor.removeAllImages();
    this.setManualAlignStep(null);
  }

  setCanvasTextureSize() {
    const activeImage = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    ActiveCanvas.setCanvasTextureSize([activeImage]);
  }

  async addManualAlignImageToCanvas(imagePath: string, revisedImageBackgroundColor?: string, originalImageBackgroundColor?: string) {
    const [overlayImage, activeImage] = await Promise.all([
      this.drawingCompareProcessor.getManualAlignImage(imagePath),
      this.waitForBackgroundImage(),
    ]);

    ActiveCanvas.canvas.add(overlayImage);
    ActiveCanvas.canvas.controlsAboveOverlay = true;

    // Set the texture size BEFORE applying any colour filters so that WebGL
    // can accommodate the full image dimensions.  Applying a filter before
    // this call uses the old (potentially too-small) fabric.textureSize and
    // causes the image to be visually cropped even though its frame is correct.
    ActiveCanvas.setCanvasTextureSize(activeImage ? [activeImage, overlayImage] : [overlayImage]);

    // Apply color filters and trigger overlay color change before activating the object,
    // so that any canvas re-renders caused by preferredRenderingMode$ emitting (via
    // activeOverlayColorSubject$) do not clear the active selection.
    ActiveCanvas.applyColorToImage(overlayImage, revisedImageBackgroundColor);
    this.activeOverlayColorSubject$.next(originalImageBackgroundColor || this.ACTIVE_DRAWING_DEFAULT_OVERLAY_COLOR);

    // bringToFront, then setActiveObject + setCoords last so the active state
    // is set after all side-effecting calls that might discard it.
    overlayImage.bringToFront();
    overlayImage.setCoords();

    // Snapshot the initial transform so computeManualAlignTransformMatrix can
    // later return the delta (move / rotate / scale) relative to this placement.
    this.manualAlignInitialTransform = overlayImage.calcTransformMatrix();
    this.manualAlignImage = overlayImage;
    ActiveCanvas.canvas.setActiveObject(overlayImage);
    this.manualAlignKeyboardEventsHandler.bind();
    this.keyboardEventsHandler.toggleListeningToKeyboardEvents(true);

    this.bindManualAlignTransformEvents();
    this.emitManualAlignTransform();

    this.sharedGraphicalTakeoffFacade.calculateCanvasViewPort();

    //Set the viewport to fit the larger of the two images
    if (!activeImage || overlayImage.width > activeImage.width) {
      ActiveCanvas.fitImageToViewport(overlayImage);
    } else {
      ActiveCanvas.fitImageToViewport(activeImage);
    }

    ActiveCanvas.canvas.requestRenderAll();       
  }

  removeManualAlignImage() {
    this.manualAlignKeyboardEventsHandler.unbind();
    this.keyboardEventsHandler.toggleListeningToKeyboardEvents(false);
    if (this.manualAlignImage) {
      ActiveCanvas.canvas.off('object:moving', this.onManualAlignImageTransformed);
      ActiveCanvas.canvas.off('object:rotating', this.onManualAlignImageTransformed);
      ActiveCanvas.canvas.off('object:scaling', this.onManualAlignImageTransformed);
      ActiveCanvas.canvas.remove(this.manualAlignImage);
      this.manualAlignImage.dispose();
      this.manualAlignImage = null;
    }

    this.manualAlignInitialTransform = null;
    this.manualAlignTransformSubject$.next(null);
    this.activeOverlayColorSubject$.next(null);
    ActiveCanvas.canvas.requestRenderAll();
  }

  private readonly onManualAlignImageTransformed = () => this.emitManualAlignTransform();

  private bindManualAlignTransformEvents(): void {
    ActiveCanvas.canvas.on('object:moving', this.onManualAlignImageTransformed);
    ActiveCanvas.canvas.on('object:rotating', this.onManualAlignImageTransformed);
    ActiveCanvas.canvas.on('object:scaling', this.onManualAlignImageTransformed);
  }

  private emitManualAlignTransform(): void {
    const img = this.manualAlignImage;
    if (!img) {
      return;
    }
    const canvas = ActiveCanvas.backgroundCanvas;
    const centerX = canvas ? canvas.getWidth() / 2 : 0;
    const centerY = canvas ? canvas.getHeight() / 2 : 0;
    this.manualAlignTransformSubject$.next({
      offsetX: Math.round(img.left - centerX),
      offsetY: Math.round(img.top - centerY),
      rotation: this.normalizeManualAlignRotation(img.angle ?? 0),
      width: Math.round(img.width * (img.scaleX ?? 1)),
      height: Math.round(img.height * (img.scaleY ?? 1)),
    });
  }

  private normalizeManualAlignRotation(rotation: number): number {
    const normalized = Math.round(rotation) % 360;
    return Object.is(normalized, -0) ? 0 : normalized;
  }

  /**
   * Update the manual-align overlay image dimensions by scaling it symmetrically from its center.
   * @param newWidth New width in pixels
   * @param newHeight New height in pixels
   */
  setManualAlignImageDimensions(newWidth: number, newHeight: number): void {
    const img = this.manualAlignImage;
    if (!img || !img.width || !img.height) {
      return;
    }

    const newScaleX = newWidth / img.width;
    const newScaleY = newHeight / img.height;

    img.scaleX = newScaleX;
    img.scaleY = newScaleY;
    img.setCoords();

    this.emitManualAlignTransform();
    ActiveCanvas.canvas.requestRenderAll();
  }

  /**
   * Rotate the manual-align overlay image.
   * @param newRotation Rotation angle in degrees
   */
  setManualAlignImageRotation(newRotation: number): void {
    const img = this.manualAlignImage;
    if (!img) {
      return;
    }

    img.angle = this.normalizeManualAlignRotation(newRotation);
    img.setCoords();

    this.emitManualAlignTransform();
    ActiveCanvas.canvas.requestRenderAll();
  }

  private async waitForBackgroundImage(): Promise<fabric.Image | null> {
    await firstValueFrom(
      this.sharedGraphicalTakeoffFacade.loadedDrawingId$.pipe(
        filter((id) => !!id),
      )
    );
    return ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image ?? null;
  }

  async setCanvasBackgroundColor(color: string) {
    await new Promise<void>((resolve) => {
      this.sharedGraphicalTakeoffFacade.whenCanvasManagerIsInitialized(async () => {
        await ActiveCanvas.setCanvasBackgroundColor(color);
        resolve();
      });
    });
  }

  /**
   * Returns a {@link TransformMatrix} describing the net transform (translation,
   * rotation, scale) applied to {@link img} since it was added via
   * {@link addManualAlignImageToCanvas}.
   *
   * The matrix satisfies:  T_initial * result = T_current
   * (i.e. result = T_initial⁻¹ * T_current)
   *
   * This ordering ensures that when applyTransform multiplies the overlay's
   * default-position matrix (≈ T_initial) by this delta, the result equals
   * T_current — placing the overlay exactly where the user left it.
   *
   * Returns the identity matrix when no initial snapshot is available.
   */
  computeManualAlignTransformMatrix(img?: fabric.Image): TransformMatrix {
    const identity: TransformMatrix = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
    const target = img ?? this.manualAlignImage;
    if (!this.manualAlignInitialTransform || !target) {
      return identity;
    }

    const currentMatrix = target.calcTransformMatrix();
    const invertedInitial = fabric.util.invertTransform(this.manualAlignInitialTransform as [number, number, number, number, number, number]);
    const delta = fabric.util.multiplyTransformMatrices(
      invertedInitial,
      currentMatrix as [number, number, number, number, number, number]
    );
    const [a, b, c, d, tx, ty] = delta;
    return { a, b, c, d, tx, ty };
  }

  async loadDrawingsForCompare(drawingCompareConfig: DrawingCompareConfig, transformMatrix: TransformMatrix) {
    //Remove any existing images or annotations before loading the drawing compare images
    this.resetDrawingCompare();

    const [originalImageConfig, revisedImageConfig] = this.drawingCompareProcessor.configureImages(
      drawingCompareConfig,
      transformMatrix
    );

    const originalImage = await this.drawingCompareProcessor.loadImage(originalImageConfig).catch((error) => {
      this.logger.error('Original image could not be loaded', error);
      return undefined as fabric.Image;
    });

    if (originalImageConfig.transformMatrix && revisedImageConfig.transformMatrix) {
      //The matrix on the original drawing will move the image x and y amount from the centre.
      //We need to allow for this by adding the difference from the centre to the returned matrix
      revisedImageConfig.transformMatrix.tx =
        originalImageConfig.transformMatrix.tx + revisedImageConfig.transformMatrix.tx;
      revisedImageConfig.transformMatrix.ty =
        originalImageConfig.transformMatrix.ty + revisedImageConfig.transformMatrix.ty;
      ActiveCanvas.applyTransform(originalImage, originalImageConfig.transformMatrix);
    }

    const revisedImage = await this.drawingCompareProcessor.loadImage(revisedImageConfig).catch((error) => {
      this.logger.error('Revised image could not be loaded', error);
    });

    if (!originalImage || !revisedImage) {
      const dialogOptions = createDialogOptions({
        message: this.translocoService.translate('sharedAnnotations.drawingCompare.errorNotification.unsuccessful'),
        primaryButtonText: this.translocoService.translate('ok'),
        isCloseDisabled: true,
      });

      const result = this.dialogService.customDialog(dialogOptions);
      return new Promise<boolean>((resolve) => {
        result.afterClosed$.subscribe(() => {
          resolve(false);
        });
      });
    }

    originalImageConfig.image = originalImage as fabric.Image;
    revisedImageConfig.image = revisedImage as fabric.Image;

    if (revisedImageConfig.transformMatrix) {
      ActiveCanvas.applyTransform(
        revisedImage,
        revisedImageConfig.transformMatrix,
        Math.abs(originalImage.angle).toFixed(0) === '0'
      );
    }

    // By default fabric filters only process images up to 2048px (and will crop larger images)
    // Set textureSize to override: http://fabricjs.com/fabric-filters ('Common errors and problems')
    // Spike to look into safer/better ways of setting textureSize: https://jira.trimble.tools/browse/HON-14161
    //Use the combined width and height of both drawings to allow for them not overlapping during an auto compare and cutting off part of the drawing
    const width = revisedImage.width + originalImage.width;
    const height = revisedImage.height + originalImage.height;
    const dimensionToUse = width > height ? width : height;
    if (dimensionToUse > fabric.textureSize) {
      this.setTextureSize(dimensionToUse);
    }

    this.sharedGraphicalTakeoffFacade.calculateCanvasViewPort();

    //Set the viewport to fit the larger of the two images
    if (revisedImage.width > originalImage.width) {
      ActiveCanvas.fitImageToViewport(revisedImageConfig.image);
    } else {
      ActiveCanvas.fitImageToViewport(originalImageConfig.image);
    }

    [originalImageConfig, revisedImageConfig].forEach((config) => {
      this.drawingCompareProcessor.applyColorToImage(config.image, config.color);
      this.drawingCompareProcessor.addImageToCanvas(config.image);
    });
    return true;
  }

  setTextureSize(size: number) {
    fabric.textureSize = size;
    if (!fabric.isWebglSupported(size)) {
      this.logger.error(`Unsupported textureSize, failed with size ${size}`);
    }
  }

  async loadAnnotations(annotationGroups: AnnotationGroup[]) {
    if (!annotationGroups) {
      return;
    }

    const defaultSelectedIds = this.getActiveObjectIds();

    ActiveCanvas.processEvent.select = false;

    const objectsToRemove = ActiveCanvas.canvas.getObjects().filter((obj) => {
      if (
        'groupType' in obj &&
        (obj.groupType === MiscFabricGroupType.reviewCircle ||
          obj.groupType === MiscFabricGroupType.autocountMissedSymbol)
      ) {
        // keep autocount review objects, they are added and removed with separate methods
        return false;
      }

      return true;
    });
    const editingStickyId = (objectsToRemove as any[]).find(
      (obj: any) => obj.groupType === AnnotationGroupType.note && obj.isEditing === true
    )?.id;
    ActiveCanvas.canvas.remove(...objectsToRemove);

    ActiveCanvas.requestRenderAll();

    // waiting for drawing to be loaded to ensure that the scale is set correctly
    const drawingLoaded = await this.sharedGraphicalTakeoffFacade.waitDrawingLoadedForAnnotations(annotationGroups);
    if (!drawingLoaded) {
      return;
    }

    const fabricObjects = this.fabricAnnotationConverter.fromAnnotationGroups(annotationGroups);

    ActiveCanvas.canvas.add(...fabricObjects);

    ActiveCanvas.processEvent.select = true;
    ActiveCanvas.activeSelectionGroupId = null;
    this.bindConnectedObjects();
    this.bindObjectDecorations();
    this.setAllObjectsSpecialStyle();

    this.selectObjectsByIds(defaultSelectedIds);

    if (editingStickyId) {
      const editingSticky = fabricObjects.find((obj) => obj.id === editingStickyId) as FabricNoteAnnotation;

      if (editingSticky) {
        editingSticky.enterEditing();
        editingSticky.selectAll();
      }
    }

    if (ActiveCanvas.detached) {
      this.disableAllTakeoffSelection();
      this.disableSelectionByGroupType('linkedView');
    } else if (this.sharedGraphicalTakeoffFacade.takeoffEditingDisabled()) {
      this.clearSelection();
      this.disableAllTakeoffSelection();
    }

    fabricObjects.forEach((obj) => {
      if (
        obj.groupType === AnnotationGroupType.rectangularWorkspace ||
        obj.groupType === AnnotationGroupType.polygonWorkspace
      ) {
        obj.sendToBack();
      }
    });

    this.sharedGraphicalTakeoffFacade.annotationGroupsLoaded(annotationGroups);
  }

  private getActiveObjectIds(): string[] {
    return ActiveCanvas.canvas.getActiveObjects().map((x: any) => {
      // if a polygon circle is selected, we need to select the polygon object
      if (x.polygon) {
        return x.polygon.id;
      }
      return x.id;
    });
  }

  private selectObjectsByIds(ids: string[]) {
    if (!this.trySelectObjectsByIds(ids)) {
      ActiveCanvas.canvas.discardActiveObject();
    }
  }

  private trySelectObjectsByIds(ids: string[]) {
    if (!Array.isArray(ids) || ids.length < 1) {
      return false;
    }

    const objsToSelect = ActiveCanvas.canvas.getObjects().filter((x: any) => ids.includes(x.id));
    if (objsToSelect.length < 1) {
      return false;
    }

    if (objsToSelect.length === 1) {
      ActiveCanvas.canvas.setActiveObject(objsToSelect[0]);
      return true;
    }

    const activeSelection = new fabric.ActiveSelection(objsToSelect, { canvas: ActiveCanvas.canvas });
    ActiveCanvas.canvas.setActiveObject(activeSelection);
    return true;
  }

  private setAllObjectsSpecialStyle() {
    const objects = ActiveCanvas.canvas.getObjects();

    for (const obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        this.utilities.setObjectSpecialStyle(objects[obj]);
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  cancelLinkToEstimatingStep() {
    const takeoffInProgress = this.sharedGraphicalTakeoffFacade.takeoffInProgress();
    if (!takeoffInProgress?.isLinkToEstimatingStep) {
      return;
    }

    this.sharedGraphicalTakeoffFacade.startTakeoff({
      ...takeoffInProgress,
      isLinkToEstimatingStep: false,
    });
  }

  private panAndZoomToSecondarySearchArea(secondarySearchArea: SecondarySearchArea) {
    const rectangle = this.patternUtils.createSecondarySearchAreaRectangle({ ...secondarySearchArea });

    const viewport = {
      width: ActiveCanvas.backgroundCanvas.getWidth(),
      height: ActiveCanvas.backgroundCanvas.getHeight(),
    };

    let scale = viewport.height / (rectangle.height + rectangle.strokeWidth * 2);
    if (scale > Config.MAX_ZOOM_LEVEL) {
      scale = Config.MAX_ZOOM_LEVEL;
    } else if (scale < 0.1) {
      scale = 0.1;
    }

    const centerMatchX = ((rectangle.aCoords.tl.x + rectangle.aCoords.br.x) * scale) / 2 - viewport.width / 2;
    const centerMatchY = ((rectangle.aCoords.tl.y + rectangle.aCoords.br.y) * scale) / 2 - viewport.height / 2;

    const positionSettings: PositionSettings = { x: -centerMatchX, y: -centerMatchY, scale };

    ActiveCanvas.setPosition(positionSettings);
  }

  updateObjectDetailScale(properties: { groupId: string; detailScale: WorkspaceDetailScale }) {
    if (!properties.groupId) {
      return;
    }

    let objectsToSave: FabricAnnotation[] = [];
    let canSave = false;

    const objectGroup = Selector.getObjectGroup(properties.groupId);
    objectGroup.forEach((obj: any) => {
      if (obj) {
        if (properties.detailScale?.id !== SCALE_TO_BE_CALIBRATED_ID) {
          obj.set({
            detailScale: properties.detailScale,
          });
        }

        obj.dirty = true;

        if (properties.detailScale?.id === SCALE_TO_BE_CALIBRATED_ID) {
          this.sharedGraphicalTakeoffFacade.setCanvasTool(
            {
              name: scaleCalibrationToolName,
              pendingCalibration: {
                saveCallback: (detailScale: WorkspaceDetailScale) => {
                  if (detailScale) {
                    obj.detailScale = detailScale;
                  }
                  this.objectDetailScaleToSaveAfterCallback(obj, objectGroup, objectsToSave);
                },
                cancelCallback: () => {
                  this.clearSelection();
                },
                scale: undefined,
              },
            },
            false
          );
        } else {
          canSave = true;
          objectsToSave = this.prepareObjectDetailScaleToSave(obj, objectGroup, objectsToSave);
        }
      }
    });

    if (canSave) {
      ActiveCanvas.canvas.requestRenderAll();
      this.annotationSaveProcessor.saveAnnotationObjects(objectsToSave, {
        actionType: ActionType.updateWorkspaceScale,
      });
      this.bindObjectDecorations();
    }
  }

  private prepareObjectDetailScaleToSave(obj: any, objectGroup: any[], objectsToSave: any[]) {
    const collidingObjects = this.workspaceUtil.getCollidingObjects(obj);

    if (collidingObjects.length > 0) {
      let changedObjects = this.workspaceUtil.updateAnnotationsScale(collidingObjects, obj.detailScale);

      changedObjects = changedObjects.filter(
        (a) =>
          a.groupType !== AnnotationGroupType.polygonWorkspace &&
          a.groupType !== AnnotationGroupType.rectangularWorkspace
      );

      objectGroup.push(...changedObjects);
    }
    objectsToSave = objectGroup;
    return objectsToSave;
  }

  private objectDetailScaleToSaveAfterCallback(obj: any, objectGroup: any[], objectsToSave: any[]) {
    objectsToSave = this.prepareObjectDetailScaleToSave(obj, objectGroup, objectsToSave);
    ActiveCanvas.canvas.requestRenderAll();
    this.annotationSaveProcessor.saveAnnotationObjects(objectsToSave, {
      actionType: ActionType.updateWorkspaceScale,
    });
    this.bindObjectDecorations();
  }

  private changeReviewAnnotationZOrder(objects: any[]) {
    objects.forEach((obj) => ActiveCanvas.canvas.bringToFront(obj));
  }

  changeAnnotationZOrder(object: FabricAnnotation, direction: OrderDirection) {
    let changeOrderFuncName: 'bringForward' | 'sendBackwards' | 'bringToFront' | 'sendToBack';
    switch (direction) {
      case 'forward':
        changeOrderFuncName = 'bringForward';
        break;
      case 'backward':
        changeOrderFuncName = 'sendBackwards';
        break;
      case 'front':
        changeOrderFuncName = 'bringToFront';
        break;
      case 'back':
        changeOrderFuncName = 'sendToBack';
        break;
      default:
        return;
    }

    const objects = Selector.getGroupByObject(object);
    objects.forEach((obj) => ActiveCanvas.canvas[changeOrderFuncName](obj));

    ActiveCanvas.canvas.requestRenderAll();
  }

  disableSelectionByGroupType(groupType: string) {
    this.forEachObject((obj) => {
      if (obj.groupType === groupType) {
        obj.set({
          selectable: false,
          hasControls: false,
          hasBorders: false,
        });
      }
    });
    ActiveCanvas.canvas.requestRenderAll();
  }

  private forEachObject(func: (obj) => void) {
    ActiveCanvas.canvas.getObjects().forEach(func);
  }

  disableAllTakeoffSelection() {
    this.clearSelection();
    this.forEachObject((obj) => {
      if (this.annotationObjectInfo.isLinked(obj)) {
        obj.set({
          selectable: false,
          hasControls: false,
          hasBorders: false,
        });
      }
    });
    ActiveCanvas.canvas.requestRenderAll();
  }

  setAllObjectsSelectionBehavior() {
    this.utilities.setAllObjectsSelectionBehavior();
  }

  clearSelection() {
    this.utilities.clearSelection();
  }

  endRun(continueRun: boolean) {
    this.sharedGraphicalTakeoffFacade.changeCanvasMode(MODES.select);
    ActiveCanvas.canvas.fire(Constants.EVENTS.endRun, { continueRun: continueRun });
    ActiveCanvas.foregroundCanvas.fire(Constants.EVENTS.endRun, { continueRun: continueRun });
  }

  undoInRun() {
    ActiveCanvas.canvas.fire(Constants.EVENTS.undoInRun);
    ActiveCanvas.foregroundCanvas.fire(Constants.EVENTS.undoInRun);
  }

  removeReviewAnnotations() {
    const allCanvasObjects = ActiveCanvas.canvas.getObjects();
    allCanvasObjects.forEach((obj) => {
      if ('groupType' in obj && obj.groupType === MiscFabricGroupType.reviewCircle) {
        ObjectUtils.destroy(obj);
      }
    });
  }

  cancelRun(isExternal: boolean) {
    ActiveCanvas.canvas?.fire(Constants.EVENTS.cancelRun, { isExternal });
    ActiveCanvas.foregroundCanvas?.fire(Constants.EVENTS.cancelRun, { isExternal });
  }

  setCalibrationKnownLength(knownLength?: CalibrationKnownLength) {
    ActiveCanvas.knownLength = knownLength;
  }

  setCalibrateKnownLength(knownLength: CalibrationKnownLength) {
    ActiveCanvas.knownLength = knownLength;
    ActiveCanvas.canvas.fire(Constants.EVENTS.calculateCalibration);
  }

  async setOverlayImage(options: {
    overlayDrawingPath: string;
    overlayMatrix?: TransformMatrix;
    invertOverlayMatrix: boolean;
    overlayColor?: string;
    activeColor?: string;
    overlayOpacity?: number;
    activeOpacity?: number;
    overlayRotation?: number;
  }) {
    const overlayMatrix = options.invertOverlayMatrix
      ? ActiveCanvas.invertTransformMatrix(options.overlayMatrix)
      : options.overlayMatrix;

    ActiveCanvas.backgroundCanvas.overlayImage?.dispose();
    // if setOverlayImageAsync rejects, then setOverlayImage rejects, and is the
    // responsibility of the caller to catch the error
    await ActiveCanvas.setOverlayImageAsync(options.overlayDrawingPath, {
      crossOrigin: 'anonymous',
      globalCompositeOperation: 'multiply',
    });

    const activeImage = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    activeImage.opacity = options.activeOpacity ?? this.ACTIVE_DRAWING_DEFAULT_OVERLAY_OPACITY;
    const overlayImage = ActiveCanvas.backgroundCanvas.overlayImage as fabric.Image;
    ActiveCanvas.setCanvasTextureSize([activeImage, overlayImage]);

    ActiveCanvas.applyOverlayImageOptions(
      overlayMatrix,
      options.overlayRotation || 0,
      options.overlayColor || this.OVERLAY_IMAGE_DEFAULT_OVERLAY_COLOR,
      options.overlayOpacity ?? this.OVERLAY_IMAGE_DEFAULT_OVERLAY_OPACITY
    );

    this.activeOverlayColorSubject$.next(options.activeColor || this.ACTIVE_DRAWING_DEFAULT_OVERLAY_COLOR);
    ActiveCanvas.requestRenderAll();
  }

  removeOverlayImage() {
    if (ActiveCanvas.backgroundCanvas?.overlayImage) {
      ActiveCanvas.backgroundCanvas.overlayImage.dispose();
      ActiveCanvas.backgroundCanvas.overlayImage = null;
    }
    this.activeOverlayColorSubject$.next(null);
  }

  drawSearchResults(results: ResultsToDraw) {
    const matches = results.matches;

    const style = results.style;
    const options: Partial<FabricAutoCountTakeoffAnnotation> = {
      baseFill: style.fillColor,
      baseStroke: style.lineColor,
      strokeWidth: style.strokeWidth,
      baseVertexStroke: style.pointColor,
      styleId: style.id,
      circleStyle: style.pointStyle as CircleStyle,
      radius: style.pointSize,
      pointText: style.pointText,
      opacity: getStyleOpacity(style),
      symbolPointId: style.symbolPointId,
      groupId: ObjectUtils.generateGuid(),
      groupType: AnnotationGroupType.autoCountTakeoff,
      ordinal: 0,
      version: LATEST_ANNOTATION_VERSION,
      layerId: results.layerId,
      customDescription: results.annotationDescription,
    };

    if (this.sharedGraphicalTakeoffFacade.takeoffInProgress()) {
      options.takeoffId = this.sharedGraphicalTakeoffFacade.takeoffInProgress().takeoffId;
    }
    const resultsToSave = [];

    for (const obj in matches) {
      if (matches.hasOwnProperty(obj)) {
        const coords = this.matchToCanvasCoords(matches[obj]);
        options.left = coords.x;
        options.top = coords.y;

        options.ordinal += 1;
        options.sourceName = results.sourceName;
        // build a new shape and add to canvas for each object in results
        const newShape = this.objectFactory.buildCircle(options, options.left, options.top) as any;
        this.utilities.setObjectSpecialStyle(newShape);

        ActiveCanvas.canvas.add(newShape);

        const { workspaceId } = this.workspaceUtil.getDetailScale(newShape);
        newShape.workspaceId = workspaceId;

        resultsToSave.push(newShape);
      }
    }

    ActiveCanvas.canvas.requestRenderAll();

    if (resultsToSave.length > 0) {
      this.annotationSaveProcessor.saveAnnotationObjects(resultsToSave, {
        actionType: ActionType.createGroup,
      });
    }

    resultsToSave.length = 0;
  }

  drawReviewResults(results: ResultsToDraw) {
    const matches = results.matches;
    const searchId = results.searchId;
    const options: Partial<FabricReviewCircle> = {};

    options.searchId = searchId;
    options.groupId = searchId; //for use downstream
    options.groupType = MiscFabricGroupType.reviewCircle;
    options.baseStroke = null;
    options.baseVertexStroke = null;
    options.ordinal = 0;
    options.version = LATEST_ANNOTATION_VERSION;

    const reviewAnnotations: FabricReviewCircle[] = [];
    matches.forEach((match) => {
      if (match.counted) {
        options.selected = false;

        options.stroke = REVIEW_COLOR.borderYellow;
        options.vertexStroke = REVIEW_COLOR.borderYellow;
        options.baseFill = results.addingMissedSymbols ? REVIEW_COLOR.fillGray : REVIEW_COLOR.fillYellow;
      } else if (match.selected === true) {
        options.selected = true;

        options.stroke = REVIEW_COLOR.borderGreen;
        options.vertexStroke = REVIEW_COLOR.borderGreen;
        options.baseFill = results.addingMissedSymbols ? REVIEW_COLOR.fillGray : REVIEW_COLOR.fillGreen;
      } else {
        options.selected = false;

        options.stroke = REVIEW_COLOR.borderRed;
        options.vertexStroke = REVIEW_COLOR.borderRed;
        options.baseFill = results.addingMissedSymbols ? REVIEW_COLOR.fillGray : REVIEW_COLOR.fillRed;
      }

      const coords = this.matchToCanvasCoords(match);
      options.left = coords.x;
      options.top = coords.y;

      options.width = match.width;
      options.height = match.height;
      options.radius = options.height > options.width ? options.height : options.width;
      options.ordinal += 1;
      options.counted = match.counted;
      // build a new shape and add to canvas for each object in results
      const newShape = this.objectFactory.buildCircleForReview(options, options.left, options.top, options.radius);
      this.utilities.setObjectSpecialStyle(newShape);
      ActiveCanvas.canvas.add(newShape);
      newShape.className = match.className;
      reviewAnnotations.push(newShape);
    });

    this.changeReviewAnnotationZOrder(reviewAnnotations);
    ActiveCanvas.canvas.requestRenderAll();
  }

  private matchToCanvasCoords(match: MatchExtended) {
    // compute x and y from results x and y offset
    let x: number;
    let y: number;

    //if this is a secondary change x and y to parent
    if (match.parentCenterX !== 0.0 && match.parentCenterY !== 0.0) {
      x = match.parentCenterX;
      y = match.parentCenterY;
    } else {
      x = match.centerX;
      y = match.centerY;
    }

    // this is needed for the calculations done as part of calculatePatternArea in pattern-search.ts
    const coords = this.calculate.getCanvasCoordsFromPatternCoords(x, y);

    return coords;
  }

  getExistingCounts(countableAnnotations: CountTakeoffAnnotation[]): Count[] {
    const counts: Count[] = [];
    countableAnnotations.forEach((counted) => {
      const coords = this.annotationObjectInfo.getAbsoluteCoords(counted);
      const calculatedCoords = this.calculate.getPatternCoordsFromCanvasCoords(coords.left, coords.top);
      const count: Count = {
        centerX: calculatedCoords.x + counted.width / 2,
        centerY: calculatedCoords.y + counted.height / 2,
        height: Math.floor(counted.height), // validation for integer on the backend
        width: Math.floor(counted.width), // validation for integer on the backend
      };
      counts.push(count);
    });

    return counts;
  }

  getViewportTransform() {
    return ActiveCanvas.canvas.viewportTransform;
  }

  hideImage(isOverlayImage: boolean) {
    this.changeImageOpacity(isOverlayImage, 0);
  }

  showImage(isOverlayImage: boolean, withOpacity: number) {
    this.changeImageOpacity(isOverlayImage, withOpacity);
  }

  changeImageOpacity(isOverlayImage: boolean, opacity: number) {
    const image = (
      isOverlayImage ? ActiveCanvas.backgroundCanvas.overlayImage : ActiveCanvas.backgroundCanvas.backgroundImage
    ) as fabric.Image;
    if (image) {
      image.opacity = opacity;
    }

    ActiveCanvas.requestRenderAll();
  }

  changeImageColor(isOverlayImage: boolean, color: string) {
    const image = (
      isOverlayImage ? ActiveCanvas.backgroundCanvas.overlayImage : ActiveCanvas.backgroundCanvas.backgroundImage
    ) as fabric.Image;

    if (image) {
      ActiveCanvas.applyColorToImage(image, color);
    }

    ActiveCanvas.requestRenderAll();
  }
}
