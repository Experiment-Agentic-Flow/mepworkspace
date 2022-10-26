import { Injectable } from '@angular/core';
import {
  AnnotationObjectInfo,
  AnnotationObjectStyler,
  AnnotationsConstants,
  ObjectUtils,
} from '@hcworkspace/shared/estimating/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import ActiveUser from '../+state/active-user';
import Constants, { MODES } from '../config/constants';
import { AnnotationDeleteProcessor } from '../core/annotation-delete.processor';
import AnnotationOutlineManager from '../core/annotation-outline.manager';
import Calculate from '../core/calculate';
import CallbackInvoker from '../core/callback-invoker';
import DataSerializer from '../core/data-serializer';
import PendingSelectionManager from '../core/pending-selection.manager';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { UncountUtils } from '../core/utilities.uncount';
import WorkspaceUtil from '../core/utilities.workspace';

const { GROUP_TYPE } = AnnotationsConstants;

@Injectable({
  providedIn: 'root',
})
export class ObjectEventsProcessor {
  private notifyToEstimating = false;
  private readonly objectsToRemove = [];
  private readonly MIN_LEGEND_SCALE = 0.5;

  constructor(
    private annotationDeleteProcessor: AnnotationDeleteProcessor,
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationObjectStyler: AnnotationObjectStyler,
    private dataSerializer: DataSerializer,
    private utilities: Utilities,
    private workspaceUtil: WorkspaceUtil,
    private pendingSelectionManager: PendingSelectionManager,
    private annotationOutlineManager: AnnotationOutlineManager
  ) {}

  onNewObjectAdded(object: any) {
    this.dataSerializer.saveObject(object, { isNew: true, unCount: false, notify: true, context: null });
    ActiveCanvas.canvas.remove(ActiveCanvas.rectangleAreaText);
    ActiveCanvas.canvas.remove(ActiveCanvas.rectangleLengthText);
    ActiveCanvas.canvas.remove(ActiveCanvas.circleAreaText);
    ActiveCanvas.canvas.remove(ActiveCanvas.circleLengthText);
  }

  onObjectsModified(args) {
    if (ActiveMode.mode.name === MODES.pan) {
      return;
    }

    ActiveCanvas.processEvent.added = true;

    Utilities.clearCanvasTextObjects();

    const objects = ObjectUtils.getObjectsOfObject(args.target);

    const modifiedObjects = new Set();

    objects.forEach((obj) => this.onObjectModified(obj, modifiedObjects));

    this.checkForLegendScale(args);

    if (!args.skipSave && modifiedObjects.size > 0) {
      const objectsToSave = this.workspaceUtil.updateWorkspaceOnObjects([...modifiedObjects]);

      this.dataSerializer.saveObjects([...objectsToSave], { notify: this.notifyToEstimating });
    }

    this.notifyToEstimating = false;
  }

  private onObjectModified(object, objectsToSave: Set<any>) {
    if (!object || object.id === undefined || !object.canvas || object.groupType === GROUP_TYPE.calibrationLine) {
      return;
    }

    this.setObjectDimensions(object);

    this.notifyToEstimating ||= object.groupType === GROUP_TYPE.connectedLine;

    if (
      object.groupType === GROUP_TYPE.connectedPolygon ||
      object.groupType === GROUP_TYPE.connectedLine ||
      object.groupType === GROUP_TYPE.dimensionLine ||
      object.groupType === GROUP_TYPE.pointGroup ||
      object.groupType === GROUP_TYPE.searchResults ||
      object.groupType === GROUP_TYPE.highlighterLine ||
      object.groupType === GROUP_TYPE.highlighter ||
      object.groupType === GROUP_TYPE.arrow
    ) {
      Selector.getObjectGroup(object.groupId).forEach((objToSave) => {
        objectsToSave.add(objToSave);
      });
    } else {
      if (object.type === 'polygonWorkspaceCircle' || object.type === 'polygonCircle') {
        if (object.polygon) {
          objectsToSave.add(object.polygon);

          if (object.polygon.groupType === GROUP_TYPE.areaAnnotation) {
            this.notifyToEstimating = true;
          }
        }

        this.clearObjectsToRemove();
      } else {
        this.notifyToEstimating = true;
        objectsToSave.add(object);
      }
    }
  }

  onKeyUp(event) {
    switch (event.which) {
      case Constants.KEY_CODES.Delete:
        this.annotationDeleteProcessor.deleteActiveObjects(event.shiftKey);
        break;
    }
  }

  onObjectAdded(e: any) {
    if (!ActiveCanvas.processEvent.added) {
      return;
    }

    Utilities.setObjectSelectionBehavior(e.target);

    if (e.target.apprentice !== undefined) {
      if (e.target.apprentice === true) {
        this.utilities.setObjectSpecialStyle(e.target);
      }
    }

    if (e.target.counted !== undefined) {
      //these are decorative annotations, not takeoff, so they'll never be counted
      if (e.target.type !== 'stickyNote' && e.target.type !== 'path') {
        if (e.target.counted === false) {
          this.utilities.setObjectSpecialStyle(e.target);
        }
      }
    }

    // first pass user annotation restrictions if user ids don't match the annotation or the user is not an admin disable all interaction
    if (e.target.userId !== undefined) {
      if (e.target.userId !== ActiveUser.user.id && ActiveUser.user.admin !== true) {
        e.target.selectable = false;
        e.target.disableUpdate = true;
      }
    }
  }

  onObjectSelected(e: any) {
    const selObject = e.target;
    if (!selObject.type) {
      //nothing selected or group selection created
      return;
    }

    //this is used for teh second item to confirm that it was a valid selectiopn after merge was clicked
    if (this.pendingSelectionManager.anyPendingSelection()) {
      if (!this.pendingSelectionManager.verifySelection(selObject)) {
        // discard unwanted selection to prevent unexpected move or delete
        selObject.canvas.discardActiveObject();
      } else {
        this.pendingSelectionManager.completeSelection(selObject);
      }
      return;
    }

    if (this.isCircleOfPolygon(selObject)) {
      return;
    }

    this.clearObjectsToRemove();

    let clickPoint: fabric.Point;
    if (selObject.oCoords) {
      const x = (selObject.oCoords.tl.x + selObject.oCoords.tr.x) / 2;
      const y = selObject.oCoords.tl.y;
      clickPoint = new fabric.Point(x, y);
    } else {
      clickPoint = new fabric.Point(e.e.offsetX, e.e.offsetY);
    }

    if (ActiveCanvas.activeSelectionGroupId && ActiveCanvas.activeSelectionGroupId !== selObject.groupId) {
      this.utilities.deselectObjectsByGroup(ActiveCanvas.activeSelectionGroupId);
    } else if (ActiveCanvas.activeSelectionGroupId === selObject.groupId) {
      this.selObjectNotify(selObject, clickPoint, Boolean(e.e?.isExternal));
      return;
    }

    if (!ActiveCanvas.processEvent.select || ActiveMode.mode.name === MODES.pan) {
      return;
    }

    let toggleCount = false;
    if (e.e !== undefined) {
      if (UncountUtils.isUncountActive()) {
        toggleCount = true;
      }
    }

    if (selObject.type === 'text') {
      return;
    }

    Utilities.displayAreaAndPerimeter(selObject);

    if (
      selObject.type === 'polygonWorkspace' ||
      selObject.groupType === GROUP_TYPE.areaAnnotation ||
      selObject.groupType === GROUP_TYPE.connectedPolygon
    ) {
      this.buildPolygonCircles(selObject);

      if (selObject.groupType === GROUP_TYPE.areaAnnotation || selObject.groupType === GROUP_TYPE.connectedPolygon) {
        Calculate.setAndRenderPolygonArea(selObject);
        Calculate.setAndRenderPolygonPerimeter(selObject);
      }
    }

    if (ActiveTool.tool.name === '') {
      if (toggleCount) {
        selObject.counted = !selObject.counted;
        this.utilities.setObjectSpecialStyle(selObject);
        this.dataSerializer.saveGroupByObject(selObject, {
          isNew: false,
          unCount: false,
          notify: true,
          context: null,
          runEnded: false,
        });
      }
      this.selObjectNotify(selObject, clickPoint, Boolean(e.e?.isExternal));
    }
  }

  private selObjectNotify(selObject: any, clickPoint, isExternal: boolean) {
    let group = null;
    if (
      ActiveCanvas.groupMode === true &&
      !(selObject.groupType === GROUP_TYPE.highlighterLine && selObject.type === 'circle')
    ) {
      let groupId = '';
      if (selObject.groupId === undefined) {
        if (selObject._objects && selObject._objects.length > 0) {
          groupId = selObject._objects[0].groupId;
        }
      } else {
        groupId = selObject.groupId;
      }

      group = this.utilities.selectObjectsByGroup(groupId);
    }

    if (group) {
      this.annotationOutlineManager.create([group]);
      CallbackInvoker.invoke({
        name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
        type: 'notify',
        data: { group, targetObject: selObject, isExternal: isExternal, clickPoint },
      });
    } else {
      CallbackInvoker.invoke({
        name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
        type: 'notify',
        data: { group: [selObject], targetObject: selObject, isExternal: isExternal, clickPoint },
      });
    }
  }

  onSelectionCleared() {
    ActiveCanvas.canvas.requestRenderAll();

    if (!ActiveCanvas.processEvent.select) {
      return;
    }

    this.clearObjectsToRemove();

    if (ActiveCanvas.activeSelectionGroupId) {
      this.utilities.deselectObjectsByGroup(ActiveCanvas.activeSelectionGroupId);
    }

    Utilities.clearCanvasTextObjects();

    this.annotationOutlineManager.clear();

    CallbackInvoker.invoke({ name: CANVAS_CALLBACK_NAME.selectionClearedCallBack, type: 'notify', data: {} });
  }

  onObjectsMoving(e: any) {
    if (!ActiveCanvas.processEvent.moving || ActiveMode.mode.name === MODES.pan || ActiveTool.tool.name !== '') {
      return;
    }

    ActiveCanvas.processEvent.added = false;

    Utilities.clearCanvasTextObjects();

    this.annotationOutlineManager.clear();

    const objects = ObjectUtils.getObjectsOfObject(e.target);
    objects.forEach((o) => this.onObjectMoving(o));
  }

  private onObjectMoving(p: any) {
    if (!p || !p.canvas) {
      return;
    }

    if (p.line1 && p.line1.decorations) {
      p.line1.showDecorations(false);
    }

    if (p.line2 && p.line2.decorations) {
      p.line2.showDecorations(false);
    }

    if (p.decorations) {
      p.showDecorations(false);
    }

    const abs = this.annotationObjectInfo.getAbsoluteCoords(p);

    switch (p.type) {
      case 'circle': {
        if (p.decorations) {
          p.updateDecorations();
          p.showDecorations(true);
        }
        if (p.connections) {
          p.updateConnections(p.groupType === GROUP_TYPE.highlighterLine);
        }
        if (p.arrow !== undefined && p.line2 !== undefined) {
          const angle = Calculate.lineAngle(p.line2.x1, p.line2.y1, p.line2.x2, p.line2.y2);
          p.arrow.angle = angle + 90;
        }
        break;
      }
      case 'triangle': {
        if (p.connections) {
          p.updateConnections(true);
        }
        break;
      }
      case 'amorphousVertex': {
        if (p.connections) {
          p.updateConnections();
        }
        break;
      }
      case 'polyVertex': {
        p.setPointCoordinates(p.left, p.top);
        //search p.polygon and find the coords that match the polyvertex, update them in polygon.points
        p.polygon.points[p.relatedPolyPoint].x = abs.left;
        p.polygon.points[p.relatedPolyPoint].y = abs.top;
        p.polygon.setCoords();
        p.polygon.initialize(p.polygon.points);
        p.polygon.top += p.polygon.height / 2;
        p.polygon.left += p.polygon.width / 2;

        Calculate.setAndRenderPolygonPerimeter(p.polygon);
        Calculate.setAndRenderPolygonArea(p.polygon);
        break;
      }
      case 'polygonWorkspaceCircle': {
        const centerCircle = p.getCenterPoint();

        p.polygon.points[p.name].x = centerCircle.x;
        p.polygon.points[p.name].y = centerCircle.y;

        const properties = ['label', 'fontSize', 'fontFamily', 'fontWeight'];
        p.polygon.initialize(p.polygon.points, this.getObjectProperties(p.polygon, properties));
        p.polygon.setCoords();

        ActiveCanvas.canvas.requestRenderAll();
        break;
      }
      case 'polygonWorkspace': {
        this.clearObjectsToRemove();

        const calcDim = p._calcDimensions();

        const diffX = p.left - calcDim.left;
        const diffY = p.top - calcDim.top;

        p.points.forEach((point) => {
          point.x += diffX;
          point.y += diffY;
        });

        p.setCoords();

        const properties = ['label', 'fontSize', 'fontFamily', 'fontWeight'];
        p.initialize(p.points, this.getObjectProperties(p, properties));

        ActiveCanvas.canvas.requestRenderAll();
        break;
      }
      case 'polygonCircle': {
        const centerCircle = p.getCenterPoint();

        p.polygon.points[p.name].x = centerCircle.x;
        p.polygon.points[p.name].y = centerCircle.y;

        const properties = ['detailScaleMultiplier', 'workspaceId'];
        p.polygon.initialize(p.polygon.points, this.getObjectProperties(p.polygon, properties));
        p.polygon.setCoords();

        Calculate.setAndRenderPolygonPerimeter(p.polygon);
        Calculate.setAndRenderPolygonArea(p.polygon);

        ActiveCanvas.canvas.requestRenderAll();
        break;
      }
      case 'polygon': {
        if (p.groupType === GROUP_TYPE.areaAnnotation || p.groupType === GROUP_TYPE.connectedPolygon) {
          this.clearObjectsToRemove();

          const calcDim = p._calcDimensions();

          const diffX = p.left - calcDim.left;
          const diffY = p.top - calcDim.top;

          p.points.forEach((point) => {
            point.x += diffX;
            point.y += diffY;
          });

          p.setCoords();

          const properties = ['detailScaleMultiplier', 'workspaceId'];
          p.initialize(p.points, this.getObjectProperties(p, properties));

          ActiveCanvas.canvas.requestRenderAll();
        }
        break;
      }
    }
  }

  onMouseDown(e) {
    const object = e.target;
    if (!object) {
      return;
    }

    if (ActiveTool.tool.name === '') {
      if (this.objectsToRemove.length === 0) {
        if (object.type === 'polygonWorkspace') {
          this.buildPolygonCircles(object);
        }

        if (
          (object.groupType === GROUP_TYPE.connectedPolygon || object.groupType === GROUP_TYPE.areaAnnotation) &&
          object.type === 'polygon'
        ) {
          this.buildPolygonCircles(object);
        }
      } else {
        ActiveCanvas.canvas.setActiveObject(this.objectsToRemove[0]);
        ActiveCanvas.canvas.requestRenderAll();
      }
    }

    this.checkForLegendSort(e);
  }

  private checkForLegendSort(e) {
    let isLegendClicked =
      e.target && e.target.selectable && e.target.groupType === AnnotationsConstants.GROUP_TYPE.legend;

    if (!isLegendClicked) {
      return;
    }

    if (e.subTargets && e.subTargets.length > 0) {
      const target = e.subTargets[0];

      CallbackInvoker.invoke({
        name: CANVAS_CALLBACK_NAME.sortLegendCallBack,
        type: 'legend',
        data: { columnHeaderId: target.id },
      });
    }
  }

  onMouseDoubleClick(e) {
    if (!e) {
      return;
    }

    const groupId = this.getTargetGroupId(e.target);
    if (groupId) {
      this.multiSelectGroup(groupId, e);
    }
  }

  private clearObjectsToRemove() {
    if (this.objectsToRemove && this.objectsToRemove.length > 0) {
      this.objectsToRemove.forEach((toRemove) => ActiveCanvas.canvas.remove(toRemove));
      this.objectsToRemove.length = 0;
    }
  }

  private getObjectProperties(object: Object, properties: string[]) {
    const newObject = {};
    properties.forEach((prop) => {
      newObject[prop] = object[prop];
    });
    return newObject;
  }

  private buildPolygonCircles(polygon) {
    this.clearObjectsToRemove();

    if (polygon.locked || !polygon.selectable) {
      return;
    }

    if (polygon.points && polygon.points.length > 0) {
      const type = polygon.type === 'polygonWorkspace' ? 'polygonWorkspaceCircle' : 'polygonCircle';

      polygon.points.forEach((point, index) => {
        const circle = new fabric.Circle({
          id: index,
          radius: 5,
          fill: 'green',
          left: point.x,
          top: point.y,
          originX: 'center',
          originY: 'center',
          hasBorders: false,
          hasControls: false,
          name: index,
          type,
          groupType: type,
          objectCaching: false,
          polygon: polygon,
        } as any);

        ActiveCanvas.canvas.add(circle);
        this.objectsToRemove.push(circle);
      });

      ActiveCanvas.canvas.requestRenderAll();

      ActiveCanvas.canvas.setActiveObject(this.objectsToRemove[0]);
    }
  }

  private isCircleOfPolygon(obj) {
    return (
      (obj.groupType === GROUP_TYPE.polygonWorkspaceCircle && obj.type === 'polygonWorkspaceCircle') ||
      (obj.groupType === GROUP_TYPE.polygonCircle && obj.type === 'polygonCircle')
    );
  }

  private setObjectDimensions(object: any) {
    if (!object) {
      return;
    }

    if (object.type === 'rect' || object.type === 'rectangleWorkspace') {
      object.resizeToScale();
      const newDimensions = Calculate.getRectanglePerimeterAndArea(
        object.width,
        object.height,
        object.detailScaleMultiplier
      );

      object
        .set('rawLength', newDimensions.rawLength)
        .set('length', newDimensions.calcLength)
        .set('area', newDimensions.area);
    }

    if (object.type === 'circle') {
      object.resizeToScale();
      Calculate.setCircleDimensions(object, object.radius);
    }

    if (object.type === 'polygon') {
      object.resizeToScale();
      Calculate.setAndRenderPolygonArea(object);
      Calculate.setAndRenderPolygonPerimeter(object);
    }

    if (object.type === 'polygonCircle' && object.groupType === GROUP_TYPE.polygonCircle) {
      Calculate.setAndRenderPolygonArea(object.polygon);
      Calculate.setAndRenderPolygonPerimeter(object.polygon);
    }
  }

  private getTargetGroupId(target): string {
    if (!target) {
      return null;
    }

    if (target.groupId) {
      return target.groupId;
    }

    // if target is a group (i.e. ActiveSelection)
    const objects = target.getObjects?.();
    if (Array.isArray(objects)) {
      return objects[0]?.groupId;
    }

    return null;
  }

  private multiSelectGroup(groupId: string, e) {
    const group = Selector.getObjectGroup(groupId);
    if (group.length < 2) {
      return;
    }

    const activeSelection = new fabric.ActiveSelection(group, { canvas: ActiveCanvas.canvas });
    ActiveCanvas.canvas.setActiveObject(activeSelection, e);

    ActiveCanvas.canvas.requestRenderAll();
  }

  private checkForLegendScale(e) {
    let scaledObject = e.target;

    if (
      scaledObject &&
      scaledObject.groupType === GROUP_TYPE.legend &&
      (scaledObject.scaleX < this.MIN_LEGEND_SCALE || scaledObject.scaleY < this.MIN_LEGEND_SCALE)
    ) {
      scaledObject
        .set({
          scaleY: this.MIN_LEGEND_SCALE,
          scaleX: this.MIN_LEGEND_SCALE,
        })
        .setCoords();
    }
  }
}
