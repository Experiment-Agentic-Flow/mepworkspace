import { Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { ActionType, AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContextType, MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { LegendPosition } from '@hcworkspace/shared/estimating/drawings/model';
import {
  FabricAnnotation,
  FabricAreaTakeoffAnnotation,
  FabricAvoidanceAreaAnnotation,
  FabricLegend,
  FabricLinkedViewAnnotation,
  FabricObject,
  FabricObjectWith,
  FabricPolygonAnnotation,
  FabricPolygonCircle,
  FabricPolygonWorkspaceAnnotation,
  FabricPolygonWorkspaceCircle,
  FabricReviewCircle,
  MiscFabricGroupType,
  MiscFabricType,
  MODES,
  SelectionInfo,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { SelectionRectangleService } from '../../services/selection-rectangle.service';
import { AutoBranchingManager } from '../auto-branching/auto-branching.manager';
import Constants from '../config/constants';
import { AnnotationDeleteProcessor } from '../core/annotation-delete.processor';
import AnnotationOutlineManager from '../core/annotation-outline.manager';
import { AnnotationSaveProcessor } from '../core/annotation-save-processor';
import Calculate from '../core/calculate';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { PendingSelectionManager } from '../core/pending-selection.manager';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import WorkspaceUtil from '../core/utilities.workspace';
import { LegendProcessor } from '../legend/legend.processor';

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
    private annotationOutlineManager: AnnotationOutlineManager,
    private annotationsApi: AnnotationsApi,
    private annotationSaveProcessor: AnnotationSaveProcessor,
    private autoBranchingManager: AutoBranchingManager,
    private autocountApi: AutocountApi,
    private calculate: Calculate,
    private fabricAnnotationConverter: FabricAnnotationConverter,
    private legendProcessor: LegendProcessor,
    private mepToastService: MepToastService,
    private pendingSelectionManager: PendingSelectionManager,
    private selectionRectangleService: SelectionRectangleService,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private translocoService: TranslocoService,
    private utilities: Utilities,
    private workspaceUtil: WorkspaceUtil
  ) {}

  onObjectsModified(args) {
    if (this.sharedGraphicalTakeoffFacade.canvasMode() === MODES.pan) {
      return;
    }

    ActiveCanvas.processEvent.added = true;

    Utilities.clearCanvasTextObjects();

    const objects = ObjectUtils.getObjectsOfObject(args.target);
    const modifiedObjectsSet = new Set<FabricObjectWith<'groupId'>>();
    objects.forEach((obj) => this.onObjectModified(obj, modifiedObjectsSet));

    this.checkForLegendScale(args);

    if (!args.skipSave && modifiedObjectsSet.size > 0) {
      const modifiedObjects = [...modifiedObjectsSet];
      const objectsToSave = this.workspaceUtil.updateWorkspaceOnObjects(modifiedObjects);

      const annotationObjectsToSave: FabricAnnotation[] = [];
      objectsToSave.forEach((objToSave) => {
        switch (objToSave.groupType) {
          case MiscFabricGroupType.legend: {
            this.saveLegendPosition(objToSave);
            break;
          }
          case AnnotationGroupType.linkedView: {
            this.updateLinkedViewAnnotation(objToSave);
            break;
          }
          case AnnotationGroupType.note: {
            objToSave.resizeToTextWidth();
            annotationObjectsToSave.push(objToSave as FabricAnnotation);
            break;
          }
          default: {
            annotationObjectsToSave.push(objToSave as FabricAnnotation);
            break;
          }
        }
      });

      this.annotationSaveProcessor.saveAnnotationObjects(annotationObjectsToSave, {
        actionType: ActionType.modifyAnnotations,
      });
    }

    this.notifyToEstimating = false;
  }

  private saveLegendPosition(legendObj: FabricLegend) {
    const absoluteCoords = this.annotationObjectInfo.getAbsoluteCoords(legendObj);
    const legendPosition: LegendPosition = {
      top: absoluteCoords.top,
      left: absoluteCoords.left,
      angle: legendObj.angle,
      scaleX: legendObj.scaleX,
      scaleY: legendObj.scaleY,
    };
    this.legendProcessor.saveLegendPosition(legendPosition, this.sharedGraphicalTakeoffFacade.loadedDrawing());
  }

  private updateLinkedViewAnnotation(linkedView: FabricLinkedViewAnnotation) {
    const viewport = ActiveCanvas.backgroundCanvas.getCanvasPanZoom();
    const linkedViewViewport = {
      a: viewport.zoomValue,
      b: 0,
      c: 0,
      d: viewport.zoomValue,
      tx: viewport.absolutePanX,
      ty: viewport.absolutePanY,
    };

    const groups = this.fabricAnnotationConverter.toAnnotationGroups([linkedView]);

    this.annotationsApi.updateLinkedViewAnnotation(groups[0], linkedViewViewport);
  }

  private onObjectModified(object, objectsToSave: Set<any>) {
    if (
      !object ||
      object.id === undefined ||
      !object.canvas ||
      object.groupType === MiscFabricGroupType.scaleCalibration
    ) {
      return;
    }

    this.setObjectDimensions(object);

    this.notifyToEstimating ||= object.groupType === AnnotationGroupType.lengthTakeoff;

    switch (object.groupType) {
      case AnnotationGroupType.lengthTakeoff:
      case AnnotationGroupType.dimension:
      case AnnotationGroupType.manualCountTakeoff:
      case AnnotationGroupType.autoCountTakeoff:
      case AnnotationGroupType.lineHighlighter:
      case AnnotationGroupType.freehandHighlighter:
      case AnnotationGroupType.pen:
      case AnnotationGroupType.arrow:
      case AnnotationGroupType.pathway: {
        Selector.getObjectGroup(object.groupId).forEach((objToSave) => {
          objectsToSave.add(objToSave);
        });
        break;
      }

      case AnnotationGroupType.polygon:
      case AnnotationGroupType.polygonWorkspace:
      case AnnotationGroupType.areaTakeoff:
      case AnnotationGroupType.avoidanceArea: {
        this.setPointsAndPositionForPolygonOnCanvas(object);

        ActiveCanvas.canvas.requestRenderAll();

        objectsToSave.add(object);
        break;
      }
      case MiscFabricGroupType.polygonCircle:
      case MiscFabricGroupType.avoidanceAreaCircle:
      case MiscFabricGroupType.polygonWorkspaceCircle: {
        if (object.polygon) {
          objectsToSave.add(object.polygon);

          if (object.polygon.groupType === AnnotationGroupType.areaTakeoff) {
            this.notifyToEstimating = true;
          }
        }

        this.clearObjectsToRemove();
        break;
      }
      case MiscFabricGroupType.selectionRectangle: {
        this.selectionRectangleService.saveSelectionRectangle(object);
        break;
      }
      default: {
        objectsToSave.add(object);
      }
    }
  }

  onKeyUp(event) {
    switch (event.which) {
      case Constants.KEY_CODES.Enter: {
        if (this.sharedGraphicalTakeoffFacade.canLinkToEstimating()) {
          this.sharedGraphicalTakeoffFacade.linkToEstimating();
        }
        break;
      }
      case Constants.KEY_CODES.Delete:
        this.annotationDeleteProcessor.deleteActiveObjects(event.shiftKey);
        break;
    }
  }

  onObjectAdded(e: any) {
    if (!ActiveCanvas.processEvent.added) {
      return;
    }

    this.utilities.setObjectSelectionBehavior(e.target);

    if (e.target.counted !== undefined) {
      //these are decorative annotations, not takeoff, so they'll never be counted
      if (e.target.type !== AnnotationType.note && e.target.type !== AnnotationType.path) {
        if (e.target.counted === false) {
          this.utilities.setObjectSpecialStyle(e.target);
        }
      }
    }
  }

  onObjectSelected(e: {
    e?: any;
    /**
     * If the selection was updated by adding one or more objects to the selection or selecting different objects this
     * array includes those objects.
     *
     * It is empty if selection was updated by removing an object from the selection.
     */
    selected: FabricObject[];
    /**
     * If the selection was updated by removing an object from the selection, this array includes that object.
     *
     * It is undefined if selection was updated by adding objects or selecting different objects.
     *
     * If all objects are de-selected, a selection cleared event is fired instead.
     */
    deselected?: FabricObject[];
  }): void {
    const canvas = e.selected[0]?.canvas || e.deselected[0].canvas;
    const selectedObjects: FabricObject[] = canvas.getActiveObjects() as FabricObject[];
    const firstSelectedObject = selectedObjects[0];

    if (this.sharedGraphicalTakeoffFacade.isSelectingEndpointOnDrawing() && firstSelectedObject) {
      this.handleEndpointSelection(firstSelectedObject);
      return;
    }

    // this is used for the second item to confirm that it was a valid selection after merge was clicked
    if (this.pendingSelectionManager.anyPendingSelection()) {
      if (!this.pendingSelectionManager.verifySelection(selectedObjects)) {
        // discard unwanted selection to prevent unexpected move or delete
        firstSelectedObject.canvas.discardActiveObject();
      } else {
        this.pendingSelectionManager.completeSelection(firstSelectedObject);
      }

      return;
    }

    if (this.isCircleOfPolygon(firstSelectedObject)) {
      return;
    }

    const autocountContext = this.autocountApi.activeContext();

    if (autocountContext.type === AutocountContextType.ReviewingOnDrawing) {
      const areAllReviewCircles = selectedObjects.every(
        (obj) => 'groupType' in obj && obj.groupType === MiscFabricGroupType.reviewCircle
      );

      if (areAllReviewCircles) {
        const reviewCircles = selectedObjects as FabricReviewCircle[];
        const areAllSelected = reviewCircles.filter((x) => !x.counted).every((t) => t.selected);

        const matchSelections: MatchSelection[] = [];

        reviewCircles.forEach((reviewCircle) => {
          if (reviewCircle.counted) {
            return;
          }

          reviewCircle.selected = !areAllSelected;

          this.utilities.setObjectSpecialStyle(reviewCircle);

          matchSelections.push({
            searchId: reviewCircle.searchId,
            className: reviewCircle.className,
            selected: reviewCircle.selected,
          });
        });

        if (matchSelections.length > 0) {
          this.autocountApi.updateSelectedMatches(matchSelections);
        }
      }

      canvas.discardActiveObject();
      canvas.requestRenderAll();

      return;
    }

    this.clearObjectsToRemove();

    const groupId = 'groupId' in firstSelectedObject ? firstSelectedObject.groupId : undefined;
    if (ActiveCanvas.activeSelectionGroupId && ActiveCanvas.activeSelectionGroupId !== groupId) {
      this.utilities.deselectObjectsByGroup(ActiveCanvas.activeSelectionGroupId);
    } else if (ActiveCanvas.activeSelectionGroupId === groupId) {
      this.styleAndNotifySelection(selectedObjects);

      return;
    }

    if (!ActiveCanvas.processEvent.select || this.sharedGraphicalTakeoffFacade.canvasMode() === MODES.pan) {
      return;
    }

    if (firstSelectedObject.type === 'text') {
      return;
    }

    this.utilities.displayAreaAndPerimeter(firstSelectedObject);

    if (
      selectedObjects.length === 1 &&
      (firstSelectedObject.type === AnnotationType.polygon ||
        firstSelectedObject.type === AnnotationType.polygonWorkspace)
    ) {
      this.buildPolygonCircles(firstSelectedObject);

      if (
        firstSelectedObject.groupType === AnnotationGroupType.areaTakeoff ||
        firstSelectedObject.groupType === AnnotationGroupType.polygon
      ) {
        this.calculate.setAndRenderPolygonArea(firstSelectedObject);
        this.calculate.setAndRenderPolygonPerimeter(firstSelectedObject);
      }
    }

    this.styleAndNotifySelection(selectedObjects, Boolean(e.e?.isExternal));

    const selectionInfo: SelectionInfo = groupId
      ? {
          groupId,
          coords:
            e.e instanceof MouseEvent
              ? { x: e.e.offsetX, y: e.e.offsetY }
              : { x: canvas.width / 2, y: canvas.height / 2 },
        }
      : undefined;
    this.sharedGraphicalTakeoffFacade.setSelectionInfo(selectionInfo);
  }

  private styleAndNotifySelection(selectedObjects: FabricObject[], isExternal: boolean = false) {
    const selectedAnnotationIds: string[] = [];
    const selectedGroupIds = new Set<string>();

    selectedObjects.forEach((obj) => {
      if ('id' in obj && obj.id && typeof obj.id === 'string') {
        selectedAnnotationIds.push(obj.id);
      }
      if ('groupId' in obj && obj.groupId) {
        selectedGroupIds.add(obj.groupId);
      }
    });

    const groups = [...selectedGroupIds].map((groupId) => {
      const group = this.utilities.selectObjectsByGroup(groupId);
      return group;
    });
    const lengthTakeoffs = groups.filter((group) => group[0].groupType === AnnotationGroupType.lengthTakeoff);
    this.annotationOutlineManager.create(lengthTakeoffs);

    this.sharedGraphicalTakeoffFacade.setSelectedAnnotations(selectedAnnotationIds, isExternal);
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

    this.sharedGraphicalTakeoffFacade.clearSelectedAnnotations();

    this.sharedGraphicalTakeoffFacade.setSelectionInfo(undefined);
  }

  onObjectsMoving(e: any) {
    if (!ActiveCanvas.processEvent.moving || this.sharedGraphicalTakeoffFacade.canvasMode() === MODES.pan) {
      return;
    }

    ActiveCanvas.processEvent.added = false;

    Utilities.clearCanvasTextObjects();

    this.annotationOutlineManager.clear();

    const objects = ObjectUtils.getObjectsOfObject(e.target);
    objects.forEach((o) => this.onObjectMoving(o));
  }

  private onObjectMoving(fabricObject: FabricObject) {
    if (!fabricObject || !fabricObject.canvas) {
      return;
    }

    if ('decorations' in fabricObject) {
      fabricObject.showDecorations(false);
    }

    switch (fabricObject.type) {
      case AnnotationType.circle: {
        if ('decorations' in fabricObject) {
          fabricObject.showDecorations(true);
        }
        if ('connections' in fabricObject) {
          fabricObject.updateConnections(fabricObject.groupType === AnnotationGroupType.lineHighlighter);
        }
        break;
      }
      case AnnotationType.triangle: {
        if ('connections' in fabricObject) {
          fabricObject.updateConnections(true);
        }
        break;
      }
      case AnnotationType.amorphousVertex: {
        if ('connections' in fabricObject) {
          fabricObject.updateConnections();
        }
        break;
      }
      case MiscFabricType.polygonWorkspaceCircle:
      case MiscFabricType.polygonCircle:
      case MiscFabricType.avoidanceAreaCircle: {
        const centerCircle = fabricObject.getCenterPoint();

        fabricObject.polygon.points[fabricObject.id].x = centerCircle.x;
        fabricObject.polygon.points[fabricObject.id].y = centerCircle.y;

        this.setPolygonPositionBasedOnPoints(fabricObject.polygon);

        if (fabricObject.type === MiscFabricType.polygonCircle) {
          this.calculate.setAndRenderPolygonPerimeter(fabricObject.polygon);
          this.calculate.setAndRenderPolygonArea(fabricObject.polygon);
        }

        ActiveCanvas.canvas.requestRenderAll();
        break;
      }
      case AnnotationType.polygon:
      case AnnotationType.polygonWorkspace:
      case AnnotationType.avoidanceArea: {
        this.clearObjectsToRemove();

        ActiveCanvas.canvas.requestRenderAll();
        break;
      }
    }
  }

  onMouseDown(e) {
    const object = e.target;
    if (!object) {
      return;
    }

    const activeTool = this.sharedGraphicalTakeoffFacade.canvasTool();
    if (!activeTool) {
      if (this.objectsToRemove.length === 0) {
        if (
          [
            AnnotationGroupType.areaTakeoff,
            AnnotationGroupType.polygon,
            AnnotationGroupType.polygonWorkspace,
            AnnotationGroupType.avoidanceArea,
          ].includes(object.groupType)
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
    const legendHeaderId =
      e.target?.selectable && e.target.groupType === MiscFabricGroupType.legend && e.subTargets?.[0]?.id;
    if (legendHeaderId) {
      this.legendProcessor.sortLegend(legendHeaderId, this.sharedGraphicalTakeoffFacade.loadedDrawing());
    }
  }

  onMouseDoubleClick(e) {
    if (!e) {
      return;
    }

    const groupId = this.getTargetGroupId(e.target);
    if (groupId && e.target.groupType !== AnnotationGroupType.note) {
      this.sharedGraphicalTakeoffFacade.selectAnnotationsByGroupIds([groupId]);
    }
  }

  private clearObjectsToRemove() {
    if (this.objectsToRemove && this.objectsToRemove.length > 0) {
      this.objectsToRemove.forEach((toRemove) => ActiveCanvas.canvas.remove(toRemove));
      this.objectsToRemove.length = 0;
    }
  }

  private buildPolygonCircles(
    polygon:
      | FabricPolygonAnnotation
      | FabricAreaTakeoffAnnotation
      | FabricPolygonWorkspaceAnnotation
      | FabricAvoidanceAreaAnnotation
  ) {
    this.clearObjectsToRemove();

    if (polygon.locked || !polygon.selectable) {
      return;
    }

    if (polygon.points && polygon.points.length > 0) {
      const groupType =
        polygon.type === AnnotationType.polygonWorkspace
          ? MiscFabricGroupType.polygonWorkspaceCircle
          : polygon.groupType === AnnotationGroupType.avoidanceArea
            ? MiscFabricGroupType.avoidanceAreaCircle
            : MiscFabricGroupType.polygonCircle;

      polygon.points.forEach((point, index) => {
        const circle = new fabric.Circle({
          radius: 5,
          fill: 'green',
          left: point.x,
          top: point.y,
          originX: 'center',
          originY: 'center',
          hasBorders: false,
          hasControls: false,
          type: groupType,
          objectCaching: false,
        }) as FabricPolygonCircle | FabricPolygonWorkspaceCircle;
        circle.id = index;
        circle.groupType = groupType;
        circle.polygon = polygon;

        ActiveCanvas.canvas.add(circle);
        this.objectsToRemove.push(circle);
      });

      ActiveCanvas.canvas.requestRenderAll();

      ActiveCanvas.canvas.setActiveObject(this.objectsToRemove[0]);
    }
  }

  private isCircleOfPolygon(obj) {
    return (
      (obj.groupType === MiscFabricGroupType.polygonWorkspaceCircle &&
        obj.type === MiscFabricGroupType.polygonWorkspaceCircle) ||
      (obj.groupType === MiscFabricGroupType.polygonCircle && obj.type === MiscFabricGroupType.polygonCircle) ||
      (obj.groupType === MiscFabricGroupType.avoidanceAreaCircle &&
        obj.type === MiscFabricGroupType.avoidanceAreaCircle)
    );
  }

  private setObjectDimensions(object: any) {
    if (!object) {
      return;
    }

    if (object.type === AnnotationType.rectangle || object.type === AnnotationType.rectangularWorkspace) {
      object.resizeToScale();
      const newDimensions = this.calculate.getRectanglePerimeterAndArea(
        object.width,
        object.height,
        object.detailScaleMultiplier
      );

      object
        .set('rawLength', newDimensions.rawLength)
        .set('length', newDimensions.calcLength)
        .set('area', newDimensions.area);
    }

    if (object.type === AnnotationType.circle) {
      object.resizeToScale();
      this.calculate.setCircleDimensions(object, object.radius);
    }

    if (object.type === AnnotationType.polygon) {
      object.resizeToScale();
      this.calculate.setAndRenderPolygonArea(object);
      this.calculate.setAndRenderPolygonPerimeter(object);
    }

    if (object.type === MiscFabricType.polygonCircle && object.groupType === MiscFabricType.polygonCircle) {
      this.calculate.setAndRenderPolygonArea(object.polygon);
      this.calculate.setAndRenderPolygonPerimeter(object.polygon);
    }

    if (object.groupType === AnnotationGroupType.linkedView) {
      object.resizeToScale();
      object.linkedView.linkedViewUseRadius = true;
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

  private checkForLegendScale(e) {
    let scaledObject = e.target;

    if (
      scaledObject &&
      scaledObject.groupType === MiscFabricGroupType.legend &&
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

  private setPointsAndPositionForPolygonOnCanvas(
    polygon:
      | FabricPolygonAnnotation
      | FabricAreaTakeoffAnnotation
      | FabricPolygonWorkspaceAnnotation
      | FabricAvoidanceAreaAnnotation
  ) {
    const transformedPoints = this.getTransformedPointsForPolygon(polygon);
    polygon.points = transformedPoints;

    this.setPolygonPositionBasedOnPoints(polygon);
  }

  private getTransformedPointsForPolygon(
    polygon:
      | FabricPolygonAnnotation
      | FabricAreaTakeoffAnnotation
      | FabricPolygonWorkspaceAnnotation
      | FabricAvoidanceAreaAnnotation
  ) {
    const matrix = polygon.calcTransformMatrix();
    const transformedPoints = polygon.points
      .map((point) => {
        return new fabric.Point(point.x - polygon.pathOffset.x, point.y - polygon.pathOffset.y);
      })
      .map((pct) => {
        return fabric.util.transformPoint(pct, matrix);
      });

    return transformedPoints;
  }

  private setPolygonPositionBasedOnPoints(
    polygon:
      | FabricPolygonAnnotation
      | FabricAreaTakeoffAnnotation
      | FabricPolygonWorkspaceAnnotation
      | FabricAvoidanceAreaAnnotation
  ) {
    // _calcDimensions() use the points of polygon to calculate the dimensions and position
    const calcDimensions = polygon._calcDimensions();

    polygon.width = calcDimensions.width;
    polygon.height = calcDimensions.height;

    // pathOffset is the center of the polygon
    polygon.pathOffset = new fabric.Point(
      calcDimensions.left + calcDimensions.width / 2,
      calcDimensions.top + calcDimensions.height / 2
    );

    // if polygon is not in a group (multi-select), set the left and top properties
    // otherwise, the left and top properties are relative to the group
    if (!polygon.group) {
      polygon.left = calcDimensions.left - polygon.strokeWidth / 2;
      polygon.top = calcDimensions.top - polygon.strokeWidth / 2;
    }
  }

  private handleEndpointSelection(object: FabricObject) {
    const showInvalidEndpointWarning = () => {
      this.mepToastService.warning(
        this.translocoService.translate('sharedGraphicalTakeoffFeature.autoBranchingRoutes.toast.validEndPoint')
      );
    };
    if (!('endPoint' in object) || !object.endPoint) {
      showInvalidEndpointWarning();
      ActiveCanvas.canvas.discardActiveObject();
      return;
    }

    const clickedAnnotationId = object.id;

    const startPointIds = this.sharedGraphicalTakeoffFacade.startPointsForConnection();
    if (startPointIds.includes(clickedAnnotationId)) {
      showInvalidEndpointWarning();
      ActiveCanvas.canvas.discardActiveObject();
      return;
    }

    this.autoBranchingManager.connectPointsToEndpoint(startPointIds, clickedAnnotationId);
    this.sharedGraphicalTakeoffFacade.cancelSelectEndpointMode();
    ActiveCanvas.canvas.discardActiveObject();
  }
}
