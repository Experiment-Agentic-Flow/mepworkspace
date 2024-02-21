import { Injectable, OnDestroy } from '@angular/core';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  CANVAS_CALLBACK_NAME,
  CANVAS_OBJECT_TYPE,
  FabricAnnotation,
  FabricObjectWith,
  MiscFabricGroupType,
  ObjectConnection,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { Object as FabricObject } from 'fabric/fabric-impl';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import { ActiveCanvasService } from '../+state/active.canvas.service';
import { StateService } from '../../application-services/state.service';
import Config from '../config/config';
import { CURSORS, MODES, TOOLS } from '../config/constants';
import { StyleConstants } from '../config/style-constants';
import { AnnotationObjectStyler } from './annotation.object.styler';
import Calculate from './calculate';
import CallbackInvoker from './callback-invoker';
import Connection from './connection';
import Decoration from './decoration';
import Selector from './selector';
import { ObjectUtils } from './utilities.object';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Injectable({
  providedIn: 'root',
})
export default class Utilities implements OnDestroy {
  readonly unsubscribe$ = new Subject<void>();
  private static borderOverride: { color: string; scaleFactor: number };

  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationObjectStyler: AnnotationObjectStyler,
    private connection: Connection,
    private decoration: Decoration,
    private activeCanvasService: ActiveCanvasService,
    private stateService: StateService,
    private translocoLocaleService: TranslocoLocaleService
  ) {
    this.stateService.canvasSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((setting) => {
      Utilities.borderOverride = setting?.showOutline
        ? {
            color: setting.outlineColor,
            scaleFactor: setting.strokeWidth,
          }
        : null;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  /**
   * Sets the behavior of the given objects when they are selected, controls selection border style,
   * selectable state and how much of the objects can be modified.
   */
  setObjectsSelectionBehavior(objects: FabricObject[]) {
    objects.forEach((obj) => {
      this.setObjectSelectionBehavior(obj);
    });
  }

  /**
   * Sets the behavior of the given object when it s selected, controls selection border style,
   * selectable state and how much of the object can be modified.
   */
  setObjectSelectionBehavior(object) {
    object.perPixelTargetFind = true;
    object.hasControls = object.hasBorders = true;

    this.setObjectSelectionStyle(object);

    switch (object.type) {
      case CANVAS_OBJECT_TYPE.circle: {
        if (object.groupType === AnnotationsConstants.GROUP_TYPE.circle) {
          object.hasControls = !object.locked;
          object.hasRotatingPoint = !object.locked;
          object.lockRotation = Boolean(object.locked);
          object.lockScalingX = Boolean(object.locked);
          object.lockScalingY = Boolean(object.locked);
        } else {
          object.hasControls = false;
          object.hasRotatingPoint = false;
          object.lockRotation = true;
          object.lockScalingX = true;
          object.lockScalingY = true;
        }
        object.lockMovementX = Boolean(object.locked);
        object.lockMovementY = Boolean(object.locked);
        break;
      }
      case CANVAS_OBJECT_TYPE.amorphousVertex: {
        object.hasBorders = true;
        object.hasControls = false;
        object.lockRotation = true;
        object.lockScalingX = true;
        object.lockScalingY = true;
        object.hasRotatingPoint = false;
        object.lockMovementX = Boolean(object.locked);
        object.lockMovementY = Boolean(object.locked);
        break;
      }
      case CANVAS_OBJECT_TYPE.rect: {
        object.hasControls = object.hasBorders = !object.locked;
        object.lockScalingX = Boolean(object.locked);
        object.lockScalingY = Boolean(object.locked);
        object.lockMovementX = Boolean(object.locked);
        object.lockMovementY = Boolean(object.locked);
        break;
      }
      case CANVAS_OBJECT_TYPE.group: {
        object.hasControls = object.hasBorders = true;
        object.perPixelTargetFind = false;
        object.lockScalingX = false;
        object.lockScalingY = false;
        break;
      }
      case CANVAS_OBJECT_TYPE.triangle:
      case CANVAS_OBJECT_TYPE.polyVertex: {
        object.hasControls = false;
        object.lockRotation = true;
        object.lockScalingX = true;
        object.lockScalingY = true;
        object.hasRotatingPoint = false;
        object.lockMovementX = Boolean(object.locked);
        object.lockMovementY = Boolean(object.locked);
        break;
      }
      case CANVAS_OBJECT_TYPE.line: {
        object.lockRotation = true;
        object.lockScalingX = true;
        object.lockScalingY = true;
        object.hasRotatingPoint = false;
        object.lockMovementY = object.lockMovementX = true;
        object.hasControls = object.hasBorders = false;
        object.perPixelTargetFind = true;
        break;
      }
      case CANVAS_OBJECT_TYPE.path: {
        object.hasControls = object.hasBorders = false;
        object.lockMovementY = object.lockMovementX = Boolean(object.locked);
        break;
      }
      case CANVAS_OBJECT_TYPE.stickyNote: {
        object.hasControls = object.hasBorders = !object.locked;
        object.lockScalingX = Boolean(object.locked);
        object.lockScalingY = Boolean(object.locked);
        object.lockMovementX = Boolean(object.locked);
        object.lockMovementY = Boolean(object.locked);
        break;
      }
      case CANVAS_OBJECT_TYPE.rectangleWorkspace: {
        object.hasControls = object.hasBorders = !object.locked;
        object.objectCaching = false;
        object.hasRotatingPoint = !object.locked;
        object.lockScalingX = Boolean(object.locked);
        object.lockScalingY = Boolean(object.locked);
        object.lockMovementX = Boolean(object.locked);
        object.lockMovementY = Boolean(object.locked);
        break;
      }
      case CANVAS_OBJECT_TYPE.polygonWorkspace: {
        object.hasControls = object.hasBorders = false;
        object.objectCaching = false;
        object.hasRotatingPoint = false;
        object.lockScalingX = true;
        object.lockScalingY = true;
        object.lockMovementX = Boolean(object.locked);
        object.lockMovementY = Boolean(object.locked);
        break;
      }
      case CANVAS_OBJECT_TYPE.polygon: {
        object.hasControls = object.hasBorders = false;
        object.objectCaching = false;
        object.hasRotatingPoint = false;
        object.lockScalingX = true;
        object.lockScalingY = true;
        object.lockMovementX = Boolean(object.locked);
        object.lockMovementY = Boolean(object.locked);
        object.lockRotation = true;
        break;
      }
      default: {
        object.hasControls = object.hasBorders = false;
        break;
      }
    }

    if (object.reviewCircle) {
      object.lockMovementY = object.lockMovementX = true;
    }

    object.selectable = this.canObjectBeSelected(object);

    // TODO: verify linked view by type?
    if (object.groupType === AnnotationsConstants.GROUP_TYPE.linkedView) {
      object.lockRotation = true;
      object.lockScalingX = true;
      object.lockScalingY = true;
      object.hasRotatingPoint = false;
      object.hasControls = false;
      object.lockMovementX = Boolean(object.locked);
      object.lockMovementY = Boolean(object.locked);
    }
  }

  private canObjectBeSelected(object: any) {
    // locked objects that can be unlocked should still be selectable per HON-20144
    let isObjectSelectable = !object.locked || this.annotationObjectInfo.supportsLock(object);

    if (object.specialType) {
      isObjectSelectable = false;
    } else if (!this.activeCanvasService.takeoffEditingEnabled && object.takeoffId) {
      isObjectSelectable = false;
    }

    if (
      this.activeCanvasService.nextTakeoff?.isLinkToEstimatingStep &&
      !this.annotationObjectInfo.canBeLinkedWithEstimating(
        object,
        this.activeCanvasService.nextTakeoff?.command.tool.name as AnnotationGroupType
      )
    ) {
      isObjectSelectable = false;
    }

    if (object.reviewCircle) {
      isObjectSelectable = false;
    }

    return isObjectSelectable;
  }

  private setObjectSelectionStyle(object) {
    let selectStyle = StyleConstants.SELECT_STYLE.unlinked;

    if (object.takeoffId) {
      selectStyle = StyleConstants.SELECT_STYLE.linked;
    }

    if (
      !(
        object.type === AnnotationsConstants.TYPE.circle &&
        object.groupType === AnnotationsConstants.GROUP_TYPE.highlighterLine
      )
    ) {
      selectStyle.border = Utilities.borderOverride?.color || selectStyle.border;
      selectStyle.borderScaleFactor = Utilities.borderOverride?.scaleFactor || selectStyle.borderScaleFactor;
    }

    object.set({
      borderColor: selectStyle.border,
      cornerColor: selectStyle.corner,
      cornerSize: selectStyle.cornerSize,
      borderScaleFactor: selectStyle.borderScaleFactor,
      transparentCorners: false,
      padding: selectStyle.padding,
      borderDashArray: selectStyle.borderDashArray,
    });
  }

  resetActiveTool() {
    const secondarySearchArea = ActiveTool.tool.secondarySearchArea as SecondarySearchArea;

    if (secondarySearchArea) {
      const rectangles = Selector.getObjectGroup(secondarySearchArea.searchId) as fabric.Object[];
      ActiveCanvas.canvas.remove(...rectangles);
    }

    if (ActiveTool.tool.name === TOOLS.patternSearch) {
      Utilities.showAnnotations();
    }

    ActiveTool.setDefaultTool();
    CallbackInvoker.invokeToggleForegroundCanvasCallback(false);
    ActiveRun.inProgress = false;

    Utilities.resetCursorForActiveMode();

    if (ActiveCanvas.canvas.isDrawingMode === true) {
      ActiveCanvas.canvas.isDrawingMode = false;
    }

    this.enableAll();

    CallbackInvoker.invokeNotify(CANVAS_CALLBACK_NAME.toolChangedCallBack, {
      tool: ActiveTool.tool,
      activeToolId: null,
    });
  }

  enableAll() {
    ActiveCanvas.readOnly = false;

    const objects = ActiveCanvas.canvas.getObjects();
    this.setObjectsSelectionBehavior(objects);

    ActiveCanvas.canvas.requestRenderAll();
  }

  static disableAll() {
    ActiveCanvas.readOnly = true;
    const objects = ActiveCanvas.canvas.getObjects();
    objects.forEach((obj: fabric.Object) => {
      obj.set({
        selectable: false,
        hasControls: false,
        hasBorders: false,
      });
    });
    ActiveCanvas.canvas.requestRenderAll();
  }

  static showAnnotations() {
    const objects = ActiveCanvas.canvas.getObjects() as any[];

    objects.forEach((object) => {
      if (object.hidden !== true) {
        object.set({ visible: true });

        if (object.decorations) {
          object.showDecorations(true);
        }
      }
    });

    ActiveCanvas.canvas.requestRenderAll();
  }

  /**
   * hide annotations on canvas except provided group types.
   * @param exceptGroupTypes except group types
   */
  hideAnnotations(exceptGroupTypes: string[]) {
    const objects = ActiveCanvas.canvas.getObjects() as any[];

    objects.forEach((object) => {
      if (!exceptGroupTypes.includes(object.groupType)) {
        object.set({ visible: false });

        if (object.decorations) {
          object.showDecorations(false);
        }
      }
    });

    ActiveCanvas.canvas.requestRenderAll();
  }

  static resetCursorForActiveMode() {
    let cursor, hoverCursor;
    if (ActiveMode.mode.name === MODES.pan) {
      cursor = CURSORS.pan;
      hoverCursor = CURSORS.pan;
    } else if (ActiveRun.inProgress) {
      cursor = CURSORS.activeTool;
      hoverCursor = CURSORS.activeTool;
    } else {
      cursor = CURSORS.default;
      hoverCursor = CURSORS.hover;
    }
    Utilities.setCursors(cursor, hoverCursor);
  }

  static setCursors(defaultCursor: CURSORS, hoverCursor: CURSORS) {
    ActiveCanvas.canvas.defaultCursor = defaultCursor;
    ActiveCanvas.foregroundCanvas.defaultCursor = defaultCursor;
    ActiveCanvas.canvas.hoverCursor = hoverCursor;
    ActiveCanvas.foregroundCanvas.hoverCursor = hoverCursor;
  }

  static shadeColor(color: string, percent: number) {
    var f = parseInt(color.slice(1), 16),
      t = percent < 0 ? 0 : 255,
      p = percent < 0 ? percent * -1 : percent,
      R = f >> 16,
      G = (f >> 8) & 0x00ff,
      B = f & 0x0000ff;
    return (
      '#' +
      (
        0x1000000 +
        (Math.round((t - R) * p) + R) * 0x10000 +
        (Math.round((t - G) * p) + G) * 0x100 +
        (Math.round((t - B) * p) + B)
      )
        .toString(16)
        .slice(1)
    );
  }

  static recalculateLineFromPoint(p, annotationObjectInfo: AnnotationObjectInfo) {
    const connection1 = p.connections.find((c) => c.attach === 'end');
    const connection2 = p.connections.find((c) => c.attach === 'start');
    const line1 = connection1?.line;
    const line2 = connection2?.line;

    const abs = annotationObjectInfo.getAbsoluteCoords(p);

    if (line2) {
      ActiveCanvas.canvas.remove(line2.lengthText);

      const lengths = this.getLineLengths(line2, line2.x2, line2.y2, p.isIsometric, abs);

      line2.set({
        x1: abs.left,
        y1: abs.top,
        rawLength: lengths.rawLength,
        length: lengths.length,
      });

      line2.setCoords();

      if (p.groupType !== MiscFabricGroupType.scaleCalibration && p.groupType !== 'arrow') {
        //things we don't need the line length displayed
        if (line2.decorations) {
          line2.updateDecorations(true);
          line2.showDecorations(true);
        }
      }
    }

    if (line1) {
      const lengths = this.getLineLengths(line1, line1.x1, line1.y1, p.isIsometric, abs);

      line1.set({
        x2: abs.left,
        y2: abs.top,
        rawLength: lengths.rawLength,
        length: lengths.length,
      });

      line1.setCoords();

      if (p.groupType !== MiscFabricGroupType.scaleCalibration && p.groupType !== 'arrow') {
        //things we don't need the line length displayed
        if (line1.decorations) {
          line1.updateDecorations(true);
          line1.showDecorations(true);
        }
      }
    }
  }

  private static getLineLengths(line, x, y, isIsometric, absoluteCoords) {
    let lineRawLength = Calculate.getLineLength(x, y, absoluteCoords.left, absoluteCoords.top);
    let lineLength = 0;

    if (!line.counted) {
      return { rawLength: 0, length: 0 };
    }

    if (!isIsometric) {
      if (line.detailScaleMultiplier) {
        lineLength = lineRawLength * line.detailScaleMultiplier;
      } else {
        lineLength = lineRawLength * Config.SCALEMULTIPLIER;
      }

      lineLength = Math.round(lineLength * 1e2) / 1e2;
    } else {
      lineRawLength = line.rawLength;
      lineLength = line.length;
    }

    return { rawLength: lineRawLength, length: lineLength };
  }

  static getCMUoM(value: any) {
    if (value.name === 'Centimeters') {
      return true;
    } else {
      return false;
    }
  }

  static getInUoM(value: any) {
    if (value.name === 'Inches') {
      return true;
    } else {
      return false;
    }
  }

  static getFtUoM(value: any) {
    if (value.name === 'Feet') {
      return true;
    } else {
      return false;
    }
  }

  static getMUoM(value: any) {
    if (value.name === 'Meters') {
      return true;
    } else {
      return false;
    }
  }
  //TODO refactor these to use decorations class moved to global for now
  static clearCanvasTextObjects() {
    ActiveCanvas.canvas.remove(ActiveCanvas.line1Text);
    ActiveCanvas.canvas.remove(ActiveCanvas.polygonLengthText);
    ActiveCanvas.canvas.remove(ActiveCanvas.polygonAreaText);
    ActiveCanvas.canvas.remove(ActiveCanvas.circleLengthText);
    ActiveCanvas.canvas.remove(ActiveCanvas.circleAreaText);
    ActiveCanvas.canvas.remove(ActiveCanvas.rectangleLengthText);
    ActiveCanvas.canvas.remove(ActiveCanvas.rectangleAreaText);
  }

  static isCanvasEmpty() {
    if (ActiveCanvas.canvas.getObjects().length > 0) return false;
    else return true;
  }

  static deleteLineConnections(lineId: string, connectedObjects: any) {
    for (var obj in connectedObjects) {
      if (connectedObjects.hasOwnProperty(obj)) {
        if (connectedObjects[obj].type === 'circle' && connectedObjects[obj].connectionIds) {
          connectedObjects[obj].removeConnection(lineId);
        }
      }
    }
  }

  /**
   * @return {Promise<string[]>}
   * quick fixes may have butchered this function
   */
  static cloneObjects(objects: any) {
    const promises: any[] = [];

    objects.forEach((obj: { clone: (arg0: (cloneResult: any) => void) => void }) => {
      const promise = new Promise((resolve, reject) => {
        try {
          obj.clone((cloneResult: any) => {
            resolve(cloneResult);
          });
        } catch (e) {
          reject(e);
        }
      });
      promises.push(promise);
    });

    return Promise.all(promises);
  }

  displayAreaAndPerimeter(object: any) {
    Utilities.clearCanvasTextObjects();
    if (object.groupType === AnnotationsConstants.GROUP_TYPE.circle) {
      if (Config.DRAWINGSCALE.scaleType !== ScaleType.NoScale) {
        if (!!object.area) {
          const objectAreaFormatted: string = this.translocoLocaleService.localizeNumber(object.area, 'decimal', this.translocoLocaleService.getLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });

          ActiveCanvas.circleAreaText.set({
            left: object.left,
            top: object.top,
            text: Config.area + ': ' + objectAreaFormatted + Config.DRAWINGSCALE.drawingUoM.abbreviation,
          });
          ActiveCanvas.canvas.add(ActiveCanvas.circleAreaText);
        }

        if (!!object.length) {
          const objectLengthFormatted: string = this.translocoLocaleService.localizeNumber(object.length, 'decimal', this.translocoLocaleService.getLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          ActiveCanvas.circleLengthText.set({
            left: object.left,
            top: object.top + 25,
            text: Config.perimeter + ': ' + objectLengthFormatted + Config.DRAWINGSCALE.drawingUoM.abbreviation,
          });
          ActiveCanvas.canvas.add(ActiveCanvas.circleLengthText);
        }
      }
    }

    if (object.groupType === AnnotationsConstants.GROUP_TYPE.rectangle) {
      if (Config.DRAWINGSCALE.scaleType !== ScaleType.NoScale) {
        if (!!object.area) {
          const objectAreaFormatted: string = this.translocoLocaleService.localizeNumber(object.area, 'decimal', this.translocoLocaleService.getLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          ActiveCanvas.rectangleAreaText.set({
            left: object.left,
            top: object.top,
            text: Config.area + ': ' + objectAreaFormatted + Config.DRAWINGSCALE.drawingUoM.abbreviation,
          });
          ActiveCanvas.canvas.add(ActiveCanvas.rectangleAreaText);
        }

        if (!!object.length) {
          const objectLengthFormatted: string = this.translocoLocaleService.localizeNumber(object.length, 'decimal', this.translocoLocaleService.getLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          ActiveCanvas.rectangleLengthText.set({
            left: object.left,
            top: object.top + 25,
            text: Config.perimeter + ': ' + objectLengthFormatted + Config.DRAWINGSCALE.drawingUoM.abbreviation,
          });
          ActiveCanvas.canvas.add(ActiveCanvas.rectangleLengthText);
        }
      }
    }
  }

  clearSelection() {
    ActiveCanvas.canvas.discardActiveObject();
    this.deselectObjectsByGroup(ActiveCanvas.activeSelectionGroupId);
    ActiveCanvas.canvas.requestRenderAll();
  }

  /**
   * Selects a group of objects by id, setting them active, displaying shadows and decorations
   * @param {groupId} id.
   */
  selectObjectsByGroup(groupId: string) {
    if (!groupId) {
      return;
    }

    const group = Selector.getObjectGroup(groupId.toLowerCase());
    ActiveCanvas.activeSelectionGroupId = groupId;

    group.forEach((obj) => {
      this.updateSelectedObjectDecorations(obj);

      (obj as fabric.Object).set('shadow', this.annotationObjectStyler.createSelectShadow());
    });
    return group;
  }

  private updateSelectedObjectDecorations(obj) {
    if (obj.type === 'line' && obj.isIsometric && obj.decorations && obj.decorations.length > 0) {
      obj.showDecorations(false);
      obj.decorations = null;
    }

    if ([AnnotationsConstants.GROUP_TYPE.highlighterLine, 'arrow'].includes(obj.groupType)) {
      return;
    }

    let showDecorations = false;
    if (obj.type === 'line') {
      const isDimensionLine = obj.groupType === 'dimensionLine';
      if ((isDimensionLine || Config.showSegmentLength) && obj.counted && obj.length > 0) {
        debugger;
        if (!obj.decorations) { 
          const objectLengthFormatted = this.translocoLocaleService.localizeNumber(obj.length, 'decimal', this.translocoLocaleService.getLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          const lengthText = !obj.isIsometric ? objectLengthFormatted + Config.DRAWINGSCALE.drawingUoM.abbreviation : obj.isoText;
          const lengthTextObj = this.decoration.drawLengthText(lengthText, { groupType: obj.groupType });
          this.decoration.attach(obj, lengthTextObj, isDimensionLine);
        }

        showDecorations = true;
      }
    } else if (obj.type === 'circle') {
      if (obj.decorations && obj.decorations.length > 0) {
        const containsAdderOrElevation = obj.adder || obj.elevation;
        if (containsAdderOrElevation) {
          showDecorations = true;
        }
      }
    }

    if (showDecorations) {
      obj.updateDecorations();
      obj.visibleDecorations = true;
      obj.showDecorations(true);
    }
  }

  /**
   * Clears selected objects by groupId
   */
  deselectObjectsByGroup(groupId: string) {
    if (!groupId) {
      return;
    }

    ActiveCanvas.activeSelectionGroupId = '';

    const group = Selector.getObjectGroup(groupId.toLowerCase());
    group.forEach((obj) => {
      if ('decorations' in obj) {
        obj.showDecorations(false);
      }

      let shadow: fabric.Shadow | null;
      if (
        ('takeoffId' in obj && obj.counted && obj.takeoffId) ||
        !this.annotationObjectInfo.isTakeoffType(obj as FabricAnnotation)
      ) {
        shadow = null;
      } else if (Config.renderShadows) {
        shadow = this.annotationObjectStyler.createUnlinkedShadow();
      } else {
        shadow = null;
      }
      (obj as fabric.Object).set('shadow', shadow);
    });

    return group;
  }

  setObjectSpecialStyle(obj) {
    this.annotationObjectStyler.setSpecialStyle(obj, { renderShadows: Config.renderShadows });
  }

  cloneDistinct<T extends FabricObjectWith<'id'>>(obj: T) {
    let result: T;
    obj.clone((cloned) => {
      result = cloned;
      result.id = ObjectUtils.generateGuid();
    });
    return result;
  }

  connectLineToCircle(line, circle, attachPoint) {
    const connection1: ObjectConnection = { attach: attachPoint, line: line };
    this.connection.connect(circle, [connection1]);
  }

  moveToMainCanvas(obj) {
    this.moveToCanvas(obj, ActiveCanvas.canvas);
  }

  private moveToCanvas(obj, targetCanvas) {
    if (!obj.canvas || obj.canvas === targetCanvas) {
      // no moving required
      return;
    }

    obj.canvas.remove(obj);
    targetCanvas.add(obj);

    if (Array.isArray(obj.decorations)) {
      obj.decorations.forEach((obj) => this.moveToCanvas(obj, targetCanvas));
    }
  }
}
