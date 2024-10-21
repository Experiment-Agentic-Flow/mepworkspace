import { Injectable } from '@angular/core';
import { AnnotationType, WorkspaceAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import {
  PATTERN_IMAGE_DPI,
  RepeatSearchTarget,
  SecondarySearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { PNG_CONVERSION_DPI } from '@hcworkspace/shared/estimating/drawings/model';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Config from '../config/config';
import Calculate from './calculate';
import { ObjectFactory } from './object-factory';
import Utilities from './utilities';

@Injectable({
  providedIn: 'root',
})
export class PatternUtils {
  constructor(
    private calculate: Calculate,
    private objectFactory: ObjectFactory,
    private utilities: Utilities,
    private imageService: ImageService,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {}

  createSecondarySearchAreaRectangle(secondarySearchArea: SecondarySearchArea): fabric.Rect {
    const options = {
      groupId: secondarySearchArea.searchId,
      groupType: MiscFabricGroupType.secondarySearchAreaRectangle,
      stroke: '#ffa500',
      vertexStroke: '#ffa500',
      angle: 360 - secondarySearchArea.orientation,
    };

    const coords = this.calculate.getCanvasCoordsFromPatternCoords(
      secondarySearchArea.centerX,
      secondarySearchArea.centerY
    );

    const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    const is90DegreesRotation = Calculate.is90DegreesRotation(img.angle);
    const width = is90DegreesRotation ? secondarySearchArea.height : secondarySearchArea.width;
    const height = is90DegreesRotation ? secondarySearchArea.width : secondarySearchArea.height;
    const dpiRatio = PATTERN_IMAGE_DPI / this.sharedGraphicalTakeoffFacade.dpi();

    const rectangle = this.objectFactory.buildRectangle(
      options,
      coords.y,
      coords.x,
      width / dpiRatio,
      height / dpiRatio
    );

    rectangle.strokeWidth = 2;
    rectangle.width += rectangle.strokeWidth;
    rectangle.height += rectangle.strokeWidth;

    this.utilities.setObjectSpecialStyle(rectangle);
    rectangle.setCoords();
    return rectangle;
  }

  buildSubRegionPoints(workspace: any): { x: number; y: number }[] {
    switch (workspace.type) {
      case AnnotationType.rectangularWorkspace: {
        const x = workspace.left - workspace.width / 2;
        const y = workspace.top + workspace.height / 2;

        const min_x = x;
        const min_y = y - workspace.height;
        const max_x = x + workspace.width;
        const max_y = y;

        return [
          { x: min_x, y: min_y },
          { x: min_x, y: max_y },
          { x: max_x, y: max_y },
          { x: max_x, y: min_y },
        ];
      }
      case AnnotationType.polygonWorkspace:
        return workspace.points.map((point) => ({
          x: point.x,
          y: point.y,
        }));
      default:
        console.warn('Cannot build sub-region points: given workspace is not a known workspace type.', workspace);
        return [];
    }
  }

  async buildRequestTargetData(
    targets: { pngPath: string; svgPath?: string; workspace?: WorkspaceAnnotation }[]
  ): Promise<RepeatSearchTarget[]> {
    const repeatTargetPromises = [];

    targets.forEach((target) => {
      repeatTargetPromises.push(this.buildRepeatSearchTarget(target));
    });

    return Promise.all(repeatTargetPromises);
  }

  private async buildRepeatSearchTarget(target: {
    pngPath: string;
    svgPath?: string;
    workspace?: WorkspaceAnnotation;
  }) {
    let repeatSearchTarget: RepeatSearchTarget = { fileUrl: target.pngPath };

    if (target.workspace) {
      const { workspaceLabel, subRegionPoints } = await this.buildWorkspaceRepeatData(
        target.pngPath,
        target.svgPath,
        target.workspace
      );

      repeatSearchTarget.workspaceLabel = workspaceLabel;
      repeatSearchTarget.subRegionPoints = subRegionPoints;
    }

    return repeatSearchTarget;
  }

  private async buildWorkspaceRepeatData(pngPath: string, svgPath: string, workspace: WorkspaceAnnotation) {
    const imgPath = svgPath ? svgPath : pngPath;
    const imageDPI = svgPath ? Config.SVG_IMAGE_DPI : PNG_CONVERSION_DPI;

    const img = await this.imageService.loadImage(imgPath);

    const workspaceLabel = workspace ? workspace.label : '';
    const workspacePoints = this.buildSubRegionPoints(workspace);

    const subRegionPoints = workspacePoints.map((point) => {
      return Calculate.getPatternCoordsFromImageCoords(point.x, point.y, {
        left: Config.DEFAULT_CENTER_LEFT,
        top: Config.DEFAULT_CENTER_TOP,
        width: img.width,
        height: img.height,
        originX: 'center',
        originY: 'center',
        dpi: imageDPI,
      });
    });

    return { workspaceLabel, subRegionPoints };
  }
}
