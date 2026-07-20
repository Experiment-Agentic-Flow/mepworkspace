import { inject, Injectable } from '@angular/core';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroupType,
  DrawingCount,
  LengthTakeoffAnnotationGroup,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  FabricLengthTakeoffAnnotation,
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  LengthTakeoffAnnotationTool,
  MultiPageRunInfo,
  ObjectConnection,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { cloneDeep } from 'lodash';
import ActiveCanvas from '../+state/active-canvas';
import Config from '../config/config';
import Constants from '../config/constants';
import { AnnotationSaveProcessor } from '../core/annotation-save-processor';
import Calculate from '../core/calculate';
import Connection from '../core/connection';
import Decoration from '../core/decoration';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import { UncountUtils } from '../core/utilities.uncount';
import WorkspaceUtil from '../core/utilities.workspace';
import { CursorEventsProcessor } from '../events/cursor-events.processor';
import { FabricAnnotationUtils } from '../utils/fabric-annotation-utils';
import { CanvasToolHandler } from './tool.handler';
import { VerticalLengths } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';

@Injectable({
  providedIn: 'root',
})
export class LengthTakeoffAnnotationToolHandler extends CanvasToolHandler {
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly annotationObjectInfo = inject(AnnotationObjectInfo);
  private readonly annotationQuantityProcessor = inject(AnnotationQuantityProcessor);
  private readonly annotationSaveProcessor = inject(AnnotationSaveProcessor);
  private readonly annotationStylesApi = inject(AnnotationStylesApi);
  private readonly calculate = inject(Calculate);
  private readonly connection = inject(Connection);
  private readonly cursorEventsProcessor = inject(CursorEventsProcessor);
  private readonly decoration: Decoration = inject(Decoration);
  private readonly fabricAnnotationConverter = inject(FabricAnnotationConverter);
  private readonly fabricAnnotationUtils = inject(FabricAnnotationUtils);
  private readonly objectFactory = inject(ObjectFactory);
  private readonly utilities = inject(Utilities);
  private readonly workspaceUtil = inject(WorkspaceUtil);
  private readonly sharedUserCompanySettingsApi = inject(SharedUserCompanySettingsApi);
  private additionStarts = 0;
  private checkedDetailScale = false;
  private readonly isoLengthEntries: any[] = [];
  private readonly lines: FabricLengthTakeoffLineAnnotation[] = [];
  private lineInProgress: FabricLengthTakeoffLineAnnotation = null;
  private readonly objectsToSave: FabricLengthTakeoffAnnotation[] = [];
  private runStarted = false;

  isActive(methodName: keyof CanvasToolHandler) {
    return (
      super.isActive() &&
      this.sharedGraphicalTakeoffFacade.canvasTool()?.name === AnnotationGroupType.lengthTakeoff &&
      (Config.isValidScale(this.sharedGraphicalTakeoffFacade.loadedDrawingScale()) || methodName === 'cancelRun')
    );
  }

  getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationGroupType.lengthTakeoff,
      ordinal: 0,
      counted: true,
      locked: false,
      detailScaleMultiplier: 1,
      workspaceId: '',
      elevation: 0,
      isIsometric: this.sharedGraphicalTakeoffFacade.isIsometric(),
    };
  }

  onMouseUp(event) {
    if (event.e.button !== 0) {
      return;
    }

    this.decoration.showSegmentLengthsDuringCreation = true;

    const tool = this.sharedGraphicalTakeoffFacade.canvasTool() as LengthTakeoffAnnotationTool;

    const multiPageRunInfo = this.sharedGraphicalTakeoffFacade.multiPageRunInfo();
    const continuedRun = multiPageRunInfo?.groupType === AnnotationGroupType.lengthTakeoff;

    if (continuedRun && !this.runStarted) {
      this.options = this.getContinuedRunValues(multiPageRunInfo);
    }

    if (tool.addToGroupId) {
      this.options.groupId = tool.addToGroupId;
    }

    if (!this.options.groupId) {
      this.options.groupId = ObjectUtils.generateGuid();
    }

    const takeoffInProgress = this.sharedGraphicalTakeoffFacade.takeoffInProgress();
    if (takeoffInProgress?.annotationGroupType === AnnotationGroupType.lengthTakeoff) {
      this.options.takeoffId = takeoffInProgress.takeoffId;
    }

    this.options.isIsometric = this.sharedGraphicalTakeoffFacade.isIsometric();
    this.runStarted = true;
    const pointer = this.canvas.getPointer(event.e);
    let points = [pointer.x, pointer.y, pointer.x, pointer.y];

    this.options.ordinal = this.options.ordinal + 2;

    if (this.lines.length > 0) {
      this.objectsToSave.push(this.lineInProgress);
    }

    if (PolarUtils.isPolarActive() && this.lines.length > 0) {
      points = [this.lines[this.lines.length - 1].x2, this.lines[this.lines.length - 1].y2, pointer.x, pointer.y];
      this.lineInProgress = this.objectFactory.buildLine(this.options, points) as FabricLengthTakeoffLineAnnotation;
    } else {
      this.lineInProgress = this.objectFactory.buildLine(this.options, points) as FabricLengthTakeoffLineAnnotation;
    }

    if (
      !this.sharedGraphicalTakeoffFacade.isIsometric() &&
      (this.decoration.showSegmentLengths === 'whenSelected' || this.decoration.showSegmentLengths === 'always')
    ) {
      const lengthText = this.decoration.drawLengthText();
      this.decoration.attach(this.lineInProgress, lengthText, false);
    }

    //line is drawn first but counts second in the run so change the ordinal back one for the next circle.
    this.options.ordinal = this.options.ordinal - 1;

    //if ctrl is held down uncount the circle
    if (UncountUtils.isUncountActive()) {
      this.options.counted = false;
    }

    let circle: FabricLengthTakeoffCircleAnnotation;

    if (this.lines.length === 0) {
      const connection: ObjectConnection[] = [{ attach: 'start', line: this.lineInProgress }];
      circle = this.objectFactory.buildCircle(
        this.options,
        this.lineInProgress.x1,
        this.lineInProgress.y1
      ) as FabricLengthTakeoffCircleAnnotation;

      this.connection.connect(circle, connection);

      if (continuedRun) {
        //update the first point with the continued run info if this is a continued run
        circle.multiDrawingLink = {
          linkRevisionId: multiPageRunInfo.revisionId,
          linkGroupId: multiPageRunInfo.groupId,
          linkDrawingName: multiPageRunInfo.drawingName,
          linkPointId: multiPageRunInfo.linkPointId,
          thisRevisionId: this.sharedGraphicalTakeoffFacade.loadedDrawingId(),
          thisDrawingName: this.sharedGraphicalTakeoffFacade.loadedDrawingName(),
          allCounts: multiPageRunInfo.drawingCounts,
        };
      }
    } else {
      const connections: ObjectConnection[] = [
        { attach: 'end', line: this.lines[this.lines.length - 1] },
        { attach: 'start', line: this.lineInProgress },
      ];
      circle = this.objectFactory.buildCircle(
        this.options,
        this.lineInProgress.x1,
        this.lineInProgress.y1
      ) as FabricLengthTakeoffCircleAnnotation;
      this.connection.connect(circle, connections);
    }

    this.lineInProgress.counted = !DisconnectUtils.isDisconnectActive();
    //set style of uncounted circle
    circle.counted = !UncountUtils.isUncountActive();
    circle.multiPageId = this.options.multiPageId;

    this.objectsToSave.push(circle);
    this.lines.push(this.lineInProgress);

    this.utilities.setObjectSpecialStyle(circle);
    this.utilities.setObjectSpecialStyle(this.lineInProgress);

    this.canvas.add(circle);
    this.canvas.add(this.lineInProgress);

    // should attach link decoration to circle after the circle has been added to the canvas
    // so that the decoration has set the canvas on the showDecorations call
    if (continuedRun && circle.multiDrawingLink) {
      const linkText = Decoration.drawLink({ position: 'left', multiDrawingLink: circle.multiDrawingLink });
      this.decoration.attach(circle, linkText, true);
      circle.showDecorations(true);

      linkText.setCoords();
    }

    // Call after adding circle so decorations get attached to the correct canvas
    const adder =
      this.sharedGraphicalTakeoffFacade.isAdderEnabled() && this.sharedGraphicalTakeoffFacade.adderOrElevationValue();
    if (adder) {
      circle.adder = adder;

      const adderText = Decoration.drawAdderText(
        circle.adder + this.sharedGraphicalTakeoffFacade.loadedDrawingScale().drawingUoM.abbreviation,
        null
      );
      this.decoration.attach<FabricLengthTakeoffCircleAnnotation>(circle, adderText, true);
      circle.showDecorations(true);

      this.sharedGraphicalTakeoffFacade.toggleAddersAndElevations();
    }

    const pointText = this.annotationStylesApi.activeStyle().pointText;
    if (pointText && !tool.addToGroupId) {
      circle.pointText = pointText;
    }

    circle.pointText = circle.counted ? circle.pointText : undefined;

    if (circle.pointText && this.decoration.showPointText !== 'never') {
      const pointText = Decoration.drawText(circle.pointText, <any>{
        position: this.sharedGraphicalTakeoffFacade.verticalLengthEnabled() ? 'bottom-right' : 'top-right',
      });
      this.decoration.attach(circle, pointText, this.decoration.showPointText === 'always');
      circle.updateDecorations(false);
      circle.showDecorations(true);
    }

    if (!this.checkedDetailScale) {
      const detailScale = this.workspaceUtil.getDetailScale(circle);
      this.options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
      this.options.workspaceId = detailScale.workspaceId;
      this.lineInProgress.detailScaleMultiplier = this.options.detailScaleMultiplier;
      this.lineInProgress.workspaceId = this.options.workspaceId;
      circle.detailScaleMultiplier = this.options.detailScaleMultiplier;
      circle.workspaceId = this.options.workspaceId;
      for (let i = 0; i < this.objectsToSave.length; i++) {
        this.objectsToSave[i].detailScaleMultiplier = this.options.detailScaleMultiplier;
        this.objectsToSave[i].workspaceId = this.options.workspaceId;
      }
      this.checkedDetailScale = true;
    }

    this.options.ordinal = this.options.ordinal + 1;

    this.setCurrentAnnotationGroup();

    this.canvas.requestRenderAll();
  }

  onMouseMove(event) {
    const tool = this.sharedGraphicalTakeoffFacade.canvasTool() as LengthTakeoffAnnotationTool;
    if (tool.addToGroupId && !this.runStarted) {
      this.startAddition();
    }

    if (!this.runStarted) {
      return;
    }

    this.moveToPointer(this.canvas.getPointer(event));
  }

  onKeyDown(e) {
    if (e.which === Constants.KEY_CODES.Enter) {
      this.endRun({ continueRun: false, notify: false });
    } else if (this.lineInProgress && DisconnectUtils.isDisconnectActive()) {
      //disconnected Run
      this.lineInProgress.counted = false;
      this.lineInProgress.length = 0;

      if ('decorations' in this.lineInProgress) {
        this.lineInProgress.showDecorations(false);
      }

      this.utilities.setObjectSpecialStyle(this.lineInProgress);
      this.canvas.requestRenderAll();
    }
  }

  setElevation(args: { elevation: number }) {
    this.options.elevation = args.elevation;

    // show elevation indicator if the run has at least one point
    const lastObject = this.objectsToSave[this.objectsToSave.length - 1] as FabricLengthTakeoffCircleAnnotation;
    if (this.objectsToSave.length > 0 && lastObject.elevation !== args.elevation) {
      const pointText = this.annotationStylesApi.activeStyle().pointText;
      if (args.elevation && pointText) {
        if ('decorations' in lastObject) {
          lastObject.removeDecorations();
        }
        if (this.decoration.showPointText !== 'never') {
          const pointTextDecoration = Decoration.drawText(pointText, {
            position: args.elevation ? 'bottom-right' : 'top-right',
          });
          this.decoration.attach(lastObject, pointTextDecoration, this.decoration.showPointText === 'always');
          if ('decorations' in lastObject) {
            lastObject.updateDecorations(false);
            lastObject.showDecorations(true);
          }
        }
      }
      this.setElevationToElement(args.elevation, lastObject);
    }

    if (this.lineInProgress) {
      this.lineInProgress.elevation = args.elevation;
    }

    this.setCurrentAnnotationGroup();
  }

  private setCurrentAnnotationGroup() {
    const objects = this.canEndRun() ? this.objectsToSave : [];
    this.fabricAnnotationUtils.setCurrentAnnotationGroup(objects);
  }

  private canEndRun() {
    // at least 3 objects: circle + line + circle
    return this.objectsToSave.length >= 3;
  }

  endRun(args?: { continueRun?: boolean; notify?: boolean }) {
    if (!this.canEndRun()) {
      this.cancelRun({ isExternal: false });
      return;
    }

    args ||= {};
    args.notify ??= !args.continueRun;

    this.runStarted = false;
    this.decoration.showSegmentLengthsDuringCreation = false;

    this.objectsToSave.forEach((obj) => {
      if ('decorations' in obj) {
        obj.showDecorations(false);
      }
    });

    //remove extra line from last circle
    const lastCircle = this.objectsToSave[this.objectsToSave.length - 1] as FabricLengthTakeoffCircleAnnotation;
    lastCircle.removeConnection(this.lineInProgress.id);
    this.removeLineInProgress();

    const tool = this.sharedGraphicalTakeoffFacade.canvasTool() as LengthTakeoffAnnotationTool;

    const multiPageRunInfo = this.sharedGraphicalTakeoffFacade.multiPageRunInfo();
    const continuedRun = multiPageRunInfo?.groupType === AnnotationGroupType.lengthTakeoff;

    //count the final group of objects for saving
    const annotationGroup = this.fabricAnnotationConverter.toAnnotationGroups(this.objectsToSave)[0];
    const groupCount = this.annotationQuantityProcessor.getIndividualGroupQuantities(annotationGroup);
    const drawingCounts = (continuedRun && cloneDeep(multiPageRunInfo.drawingCounts)) || [];

    //if continued run from previous page add a drawingCount to the first point
    const firstCircle = this.objectsToSave[0] as FabricLengthTakeoffCircleAnnotation;
    if (continuedRun) {
      const drawingCount = {
        revisionId: this.sharedGraphicalTakeoffFacade.loadedDrawingId(),
        drawingName: this.sharedGraphicalTakeoffFacade.loadedDrawingName(),
        linkPointId: firstCircle.id,
        groupId: this.options.groupId,
        length: groupCount.countedLength,
        count: groupCount.countedCount,
        segment: groupCount.countedSegments,
      };
      drawingCounts.push(drawingCount);
    }

    //if continuing run to another page add drawing count to last point
    if (args.continueRun) {
      const drawingCount2 = {
        revisionId: this.sharedGraphicalTakeoffFacade.loadedDrawingId(),
        drawingName: this.sharedGraphicalTakeoffFacade.loadedDrawingName(),
        linkPointId: lastCircle.id,
        groupId: this.options.groupId,
        length: groupCount.countedLength,
        count: groupCount.countedCount,
        segment: groupCount.countedSegments,
      };
      drawingCounts.push(drawingCount2);

      if (tool.addToGroupId) {
        const objectsBeforeAddition = this.objectsToSave.slice(0, this.additionStarts);
        const multiDrawingLink = this.annotationObjectInfo.getNonPendingMultiDrawingLink(objectsBeforeAddition);

        if (multiDrawingLink) {
          multiDrawingLink.allCounts.forEach((existingCount) => {
            const alreadyAdded = drawingCounts.find((dc) => dc.linkPointId === existingCount.linkPointId);
            if (!alreadyAdded) {
              drawingCounts.push(existingCount);
            }
          });
        }
      }
    }

    if (continuedRun) {
      //update the first point with the continued run calculated length and count if this is a continued run
      firstCircle.multiDrawingLink.allCounts = drawingCounts;
    }

    if (args.continueRun) {
      const lastLine = this.objectsToSave[this.objectsToSave.length - 2] as FabricLengthTakeoffLineAnnotation;

      const multiPageId = lastCircle.multiPageId ?? lastCircle.groupId;

      this.objectsToSave.forEach((obj) => {
        obj.multiPageId = multiPageId;
      });

      //add multiDrawingLink to last circle in the run
      lastCircle.multiDrawingLink = {
        linkRevisionId: 'PENDING',
        linkDrawingName: 'PENDING',
        linkPointId: 'PENDING',
        linkGroupId: 'PENDING',
        thisRevisionId: this.sharedGraphicalTakeoffFacade.loadedDrawingId(),
        thisDrawingName: this.sharedGraphicalTakeoffFacade.loadedDrawingName(),
        allCounts: drawingCounts,
      };

      const isNew = continuedRun ? multiPageRunInfo.isNew : !tool.addToGroupId;

      const runInfo: MultiPageRunInfo = {
        isNew,
        revisionId: this.sharedGraphicalTakeoffFacade.loadedDrawingId(),
        drawingName: this.sharedGraphicalTakeoffFacade.loadedDrawingName(),
        groupId: lastCircle.groupId,
        groupType: lastCircle.groupType,
        drawingCounts,
        linkPointId: lastCircle.id,
        multiPageId,
        additionOptions: this.getAdditionOptions(lastCircle, lastLine),
      };

      this.sharedGraphicalTakeoffFacade.setMultiPageRunInfo(runInfo);
    }

    this.utilities.setObjectsSelectionBehavior(this.objectsToSave);

    const objectsSnapshot = [...this.objectsToSave];
    this.utilities.moveObjectsToMainCanvas(objectsSnapshot);

    const isAddition = Boolean(tool.addToGroupId);
    const isIsometric = this.sharedGraphicalTakeoffFacade.isIsometric();

    if (isIsometric) {
      const groups = this.fabricAnnotationConverter.toAnnotationGroups(objectsSnapshot);
      this.sharedGraphicalTakeoffFacade.requestIsoInput(groups[0] as LengthTakeoffAnnotationGroup);
    } else if (this.sharedGraphicalTakeoffFacade.multiPageRunInfo()) {
      const groupsToSave = this.fabricAnnotationConverter.toAnnotationGroups(objectsSnapshot);

      this.annotationsApi.setPendingAnnotationGroups(groupsToSave);

      if (!args.continueRun) {
        this.annotationsApi.commitPendingAnnotationGroupsByMultiPageId(
          this.sharedGraphicalTakeoffFacade.multiPageRunInfo().multiPageId
        );
        this.sharedGraphicalTakeoffFacade.clearMultiPageRunInfo();
      }
    } else {
      this.annotationSaveProcessor.saveAnnotationObjects([...objectsSnapshot], {
        actionType: isAddition ? ActionType.addToRun : ActionType.createGroup,
      });
    }

    this.resetToolState();
    this.canvas.requestRenderAll();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    this.runStarted = false;

    const tool = this.sharedGraphicalTakeoffFacade.canvasTool() as LengthTakeoffAnnotationTool;

    this.objectsToSave.forEach((obj, index) => {
      if (tool.addToGroupId) {
        if (index === this.additionStarts - 1) {
          const circle = obj as FabricLengthTakeoffCircleAnnotation;
          const endConnection = circle.connections.find((c) => c.attach === 'start');
          circle.removeConnection(endConnection.line.id);
        } else if (index > this.additionStarts - 1) {
          ObjectUtils.destroy(obj);
        }
      } else {
        ObjectUtils.destroy(obj);
      }
    });

    this.removeLineInProgress();

    this.canvas.requestRenderAll();

    const data = {
      isExternal: args.isExternal,
      groupId: this.options.groupId,
    };

    this.resetToolState();

    return data;
  }

  undoInRun() {
    if (this.lines.length < 2) {
      if (this.additionStarts > 0 || (this.additionStarts === 0 && this.lines.length === 0)) {
        // Cancel on last undo when adding to run
        const takeoffInProgress = this.sharedGraphicalTakeoffFacade.takeoffInProgress();
        const isExternal = takeoffInProgress?.annotationGroupType === AnnotationGroupType.lengthTakeoff;
        this.canvas.fire(Constants.EVENTS.cancelRun, { isExternal });
      } else {
        // Restart the run
        this.resetRun();
      }
      return;
    }

    this.removeLineInProgress();

    const lastCircle = this.objectsToSave.pop();
    ObjectUtils.destroy(lastCircle);

    this.lineInProgress = this.objectsToSave.pop() as FabricLengthTakeoffLineAnnotation;
    if (this.lineInProgress) {
      this.options.ordinal = this.options.ordinal - 2;

      this.setCurrentAnnotationGroup();

      const newLastCircle = this.objectsToSave[this.objectsToSave.length - 1];
      this.options.elevation = newLastCircle.elevation;

      this.moveToPointer(this.cursorEventsProcessor.getMostRecentPointer());
    }
  }

  resetRun() {
    const tool = this.sharedGraphicalTakeoffFacade.canvasTool() as LengthTakeoffAnnotationTool;
    this.objectsToSave.forEach((obj, index) => {
      if (tool.addToGroupId) {
        if (index === this.additionStarts - 1) {
          const circleObj = obj as FabricLengthTakeoffCircleAnnotation;
          const endConnection = circleObj.connections.find((c) => c.attach === 'start');
          circleObj.removeConnection(endConnection.line.id);
        } else if (index > this.additionStarts - 1) {
          ObjectUtils.destroy(obj);
        }
      } else {
        ObjectUtils.destroy(obj);
      }
    });

    this.removeLineInProgress();
    this.canvas.requestRenderAll();

    this.additionStarts = 0;
    this.checkedDetailScale = false;
    this.isoLengthEntries.length = 0;
    this.lines.length = 0;
    this.lineInProgress = null;
    this.objectsToSave.length = 0;
    this.runStarted = false;

    this.setCurrentAnnotationGroup();
  }

  resetToolState() {
    this.decoration.showSegmentLengthsDuringCreation = false;
    this.additionStarts = 0;
    this.checkedDetailScale = false;
    this.isoLengthEntries.length = 0;
    this.lines.length = 0;
    this.lineInProgress = null;
    this.objectsToSave.length = 0;
    this.runStarted = false;

    super.resetToolState();
  }

  private startAddition() {
    const tool = this.sharedGraphicalTakeoffFacade.canvasTool() as LengthTakeoffAnnotationTool;

    this.runStarted = true;
    this.options.groupId = tool.addToGroupId;
    const group = Selector.getObjectGroup(this.options.groupId) as FabricLengthTakeoffAnnotation[];
    const { lastCircle, lastLine } = this.getObjectsToAddTo(group, tool.additionStartId);
    const startPoints = [lastCircle.left, lastCircle.top, lastCircle.left, lastCircle.top];
    Object.assign(this.options, this.getAdditionOptions(lastCircle, lastLine));
    this.options.isIsometric = this.sharedGraphicalTakeoffFacade.isIsometric();
    this.options.counted = true;
    this.additionStarts = group.length;
    this.checkedDetailScale = true;

    this.lineInProgress = this.objectFactory.buildLine(this.options, startPoints) as FabricLengthTakeoffLineAnnotation;
    if (!this.sharedGraphicalTakeoffFacade.isIsometric()) {
      const lengthText = this.decoration.drawLengthText();
      this.decoration.attach(this.lineInProgress, lengthText, false);
    }
    this.lines.push(this.lineInProgress);
    this.canvas.add(this.lineInProgress);

    const connection: ObjectConnection[] = [{ attach: 'start', line: this.lineInProgress }];
    this.connection.connect(lastCircle, connection);

    this.objectsToSave.push(...group);
  }

  private getObjectsToAddTo(
    group: FabricLengthTakeoffAnnotation[],
    additionStartId: string
  ): { lastCircle: FabricLengthTakeoffCircleAnnotation; lastLine: FabricLengthTakeoffLineAnnotation } {
    const indexOfAdditionStart = additionStartId
      ? group.findIndex((obj) => obj.id === additionStartId)
      : group.length - 1;

    const lastCircle = group[indexOfAdditionStart] as FabricLengthTakeoffCircleAnnotation;
    const lastLine = lastCircle.connections[0]?.line;
    return { lastCircle, lastLine };
  }

  private moveToPointer(pointer: { x: number; y: number }) {
    if ('decorations' in this.lineInProgress) {
      this.lineInProgress.showDecorations(false);
    }

    this.redrawLine(pointer);

    if (DisconnectUtils.isDisconnectActive()) {
      this.lineInProgress.counted = false;
      this.lineInProgress.length = 0;
    } else {
      this.lineInProgress.counted = true;
    }

    this.utilities.setObjectSpecialStyle(this.lineInProgress);

    const lineLengths = this.calculate.getScaledLineLengths(this.lineInProgress);
    this.lineInProgress.length = lineLengths.length;
    this.lineInProgress.rawLength = lineLengths.rawLength;

    if ('decorations' in this.lineInProgress) {
      this.lineInProgress.showDecorations(true);
    }
    this.lineInProgress.setCoords();
    this.lineInProgress.visible = true;
    this.canvas.requestRenderAll();
  }

  private getAdditionOptions(lastCircle: FabricLengthTakeoffCircleAnnotation, lastLine: LengthTakeoffLineAnnotation) {
    return {
      baseFill: lastCircle.baseFill,
      baseStroke: lastLine.baseStroke,
      baseStrokeDashArray: lastLine.baseStrokeDashArray || null,
      baseVertexStroke: lastCircle.baseVertexStroke,
      circleStyle: lastCircle.circleStyle,
      customDescription: lastCircle.customDescription,
      sourceName: lastCircle.sourceName,
      description: lastCircle.description,
      detailScaleMultiplier: lastCircle.detailScaleMultiplier,
      elevation: lastCircle.elevation,
      fill: lastCircle.baseFill,
      layerId: lastLine.layerId,
      linePattern: lastLine.linePattern || null,
      locked: Boolean(lastCircle.locked),
      multiPageId: lastCircle.multiPageId,
      opacity: lastCircle.opacity,
      ordinal: lastCircle.ordinal + 1,
      pointText: lastCircle.pointText || '',
      pointTextBackground: lastCircle.pointTextBackground,
      pointTextColor: lastCircle.pointTextColor,
      radius: lastCircle.radius,
      stroke: lastLine.baseStroke,
      strokeDashArray: lastLine.baseStrokeDashArray || null,
      strokeWidth: lastLine.strokeWidth,
      styleId: lastLine.styleId,
      symbolPointId: lastCircle.symbolPointId,
      takeoffId: lastCircle.takeoffId,
      vertexStroke: lastCircle.baseVertexStroke,
      workspaceId: lastCircle.workspaceId,
    };
  }

  private redrawLine(pointer: { x: number; y: number }) {
    if (!DisconnectUtils.isDisconnectActive()) {
      const coords = PolarUtils.getPolarCoords(pointer, this.lineInProgress.x1, this.lineInProgress.y1);

      this.lineInProgress.set({ x2: coords.x, y2: coords.y, scaleX: 1, scaleY: 1 });
    } else {
      this.lineInProgress.set({ x2: pointer.x, y2: pointer.y, scaleX: 1, scaleY: 1 });
    }
  }

  private removeLineInProgress() {
    this.canvas.remove(ActiveCanvas.line1Text);

    ObjectUtils.destroy(this.lineInProgress);

    this.lines.pop();
  }

  private setElevationToElement(elevation: number, elevationPoint: FabricLengthTakeoffCircleAnnotation) {
    const increaseElevation = elevation >= elevationPoint.elevation;

    const bindInfo = {
      left: elevationPoint.left,
      top: elevationPoint.top,
      radius: elevationPoint.radius,
      solidStroke: true,
      bindObj: {},
    };

    elevationPoint.elevation = elevation;

    if (elevationPoint.ordinal > 1) {
      const indicatorStyle = increaseElevation ? Config.ELEVATION_INDICATOR.above : Config.ELEVATION_INDICATOR.below;
      const crossPoint = Decoration.drawCrossPoint(bindInfo.left, bindInfo.top, bindInfo.radius, indicatorStyle);
      this.decoration.attach(elevationPoint, crossPoint.line1, true);
      this.decoration.attach(elevationPoint, crossPoint.line2, true);
    }

    const elevationText = Decoration.drawElevationText(
      elevationPoint.elevation,
      this.sharedGraphicalTakeoffFacade.loadedDrawingScale().drawingUoM.abbreviation
    );
    this.decoration.attach(elevationPoint, elevationText, true);

    elevationPoint.showDecorations(false);

    if (elevationPoint.decorations) {
      elevationPoint.visibleDecorations =
        this.sharedUserCompanySettingsApi.canvasSettings().showVerticalLength === VerticalLengths.showAlways;
      elevationPoint.showDecorations(true, true);
    }

    this.canvas.requestRenderAll();
  }

  private getContinuedRunValues(runInfo: MultiPageRunInfo) {
    const continuedRunOptions = {
      ...runInfo.additionOptions,
      groupType: AnnotationGroupType.lengthTakeoff,
      ordinal: 0,
      counted: true,
      detailScaleMultiplier: 1,
      workspaceId: '',
      elevation: 0,
      multiPageId: runInfo.multiPageId,
    };
    return continuedRunOptions;
  }
}
