import { Injectable } from '@angular/core';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { LegacyAnnotation, LegacyAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { Vector } from '@hcworkspace/takeoff/graphical/model';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { jsonNode45, jsonNode90 } from './nodesolver-template-nodes';

@Injectable({ providedIn: 'root' })
export class AutomaticFittingsSolverService {
  constructor(private translocoService: TranslocoService) {}

  getAnnotationDetails(connectorPoint: LegacyAnnotation, annotationGroup: LegacyAnnotationGroup) {
    const annotationLines: LegacyAnnotation[] = [];
    let jsonNode = null;
    let bendAngle = null;
    connectorPoint.connectionIds.forEach((connectionId) => {
      const annotationLine = annotationGroup.annotations.find((annotation) => annotation.id === connectionId.lineId);
      if (annotationLine.counted) {
        annotationLines.push(annotationLine);
      }

      if (annotationLines.length === 2) {
        bendAngle = this.getBendAngle(annotationLines[0], annotationLines[1]);

        if (bendAngle > 0) {
          if (bendAngle === 45) {
            jsonNode = jsonNode45;
          } else {
            jsonNode = jsonNode90;
          }

          jsonNode.Elements[0].PropertySet.pipeLength = annotationLines[0].rawLength;
          jsonNode.Elements[1].PropertySet.pipeLength = annotationLines[1].rawLength;
        }
      }
    });
    const annotationDetails = { jsonNode: jsonNode, connectorId: connectorPoint.id, bendAngle: bendAngle };
    return annotationDetails;
  }

  getAngleFromNodeSolverResult(nsResult: any) {
    let angle = null;
    nsResult?.solution?.forEach((solution) => {
      solution.elements?.find((element) => {
        if (element?.propertySet?.isMainElement === true && element.propertySet.angle != null) {
          angle = element.propertySet.angle;
        }
      });
    });
    return angle;
  }

  getLineItemBendSolution(
    bendAngle: number,
    annotationGroupId: string,
    annotationId: string,
    estimateLineItem: EstimateLineItem
  ): EstimateLineItem {
    let itemDescription = `${this.translocoService.translate(
      'takeoffAutomaticFittings.automaticFittings.bend'
    )} ${bendAngle} ${this.translocoService.translate('takeoffAutomaticFittings.automaticFittings.degree')} | ${
      estimateLineItem.itemDescription
    }`;
    if (estimateLineItem.sizeString) {
      itemDescription = itemDescription.concat(` | ${estimateLineItem?.sizeString}`);
    }

    return {
      annotationGroupId: annotationGroupId,
      annotationId: annotationId,
      catalog: Catalog.Custom,
      discountMultiplier: 1,
      drawingId: estimateLineItem.drawingId,
      estimateId: estimateLineItem.estimateId,
      id: Guid.create().toString(),
      isAutomaticFitting: true,
      isAssembly: false,
      itemDescription: itemDescription,
      itemId: null,
      itemType: '',
      labor: 0,
      laborTotal: 0,
      manufacturer: '',
      material: '',
      measureType: ItemMeasureType.Count,
      netPrice: 0,
      origin: Origin.Automatic,
      priceQuantity: 1,
      laborQuantity: 1,
      priceTotal: 0,
      quantity: 1,
      sizeString: null,
      sizes: [],
      unitPrice: 0,
      wbsMetadata: estimateLineItem.wbsMetadata,
      workBreakdown1: estimateLineItem.workBreakdown1,
      workBreakdown2: estimateLineItem.workBreakdown2,
      workBreakdown3: estimateLineItem.workBreakdown3,
      workBreakdown4: estimateLineItem.workBreakdown4,
    };
  }

  getConnectorPoints(annotationGroup: LegacyAnnotationGroup): LegacyAnnotation[] {
    if (annotationGroup?.annotations == null || annotationGroup.annotations.length === 0) {
      return [];
    }

    //find the circles (connectorPoints) which indicates the bends locations
    let connectorPoints = annotationGroup.annotations.filter((a) => a.type === 'circle');
    if (connectorPoints[connectorPoints.length - 1].counted) {
      connectorPoints = connectorPoints.slice(0, connectorPoints.length - 1);
    }
    if (connectorPoints[0].counted) {
      connectorPoints = connectorPoints.slice(1);
    }
    return connectorPoints.filter((c) => c.counted);
  }
  getPartialLineItemBendSolution(
    bendAngle: number,
    annotationGroupId: string,
    annotationId: string,
    itemDescription: string
  ): Partial<EstimateLineItem> {
    let bendDescription = `${this.translocoService.translate(
      'takeoffAutomaticFittings.automaticFittings.bend'
    )} ${bendAngle} ${this.translocoService.translate('takeoffAutomaticFittings.automaticFittings.degree')} | ${
      itemDescription
    }`;

    return {
      annotationGroupId: annotationGroupId,
      annotationId: annotationId,
      catalog: Catalog.Custom,
      discountMultiplier: 1,
      id: Guid.create().toString(),
      isAutomaticFitting: true,
      isAssembly: false,
      itemDescription: itemDescription,
      itemId: null,
      itemType: '',
      labor: 0,
      laborTotal: 0,
      manufacturer: '',
      material: '',
      measureType: ItemMeasureType.Count,
      netPrice: 0,
      origin: Origin.Automatic,
      priceQuantity: 1,
      laborQuantity: 1,
      priceTotal: 0,
      quantity: 1,
      sizeString: null,
      sizes: [],
      unitPrice: 0,
    };
  }

  getBendAngle(line1: any, line2: any): number {
    const vector1: Vector = {
      X: +line1.x2 - +line1.x1,
      Y: +line1.y2 - +line1.y1,
    };

    const vector2: Vector = {
      X: +line2.x2 - +line2.x1,
      Y: +line2.y2 - +line2.y1,
    };

    const smallestAngleBetweenVectors = this.getSmallestAngleBetweenVectors(vector1, vector2);

    return this.getCompensatedAngle(smallestAngleBetweenVectors);
  }

  private getCompensatedAngle(angle: number): number {
    if (angle < 22.5) {
      return 0;
    }
    if (angle >= 22.5 && angle < 67.5) {
      return 45;
    }
    return 90;
  }

  private getSmallestAngleBetweenVectors(firstVector: Vector, secondVector: Vector) {
    this.normalizeVector(firstVector);
    this.normalizeVector(secondVector);

    let dotProduct = firstVector.X * secondVector.X + firstVector.Y * secondVector.Y;

    if (dotProduct < -1.0) {
      dotProduct = -1.0;
    } else if (dotProduct > 1.0) {
      dotProduct = 1;
    }
    const angle = Math.acos(dotProduct);

    return this.getDegreesFromRadians(angle);
  }

  private normalizeVector(vector: Vector) {
    const length = this.getVectorLength(vector);
    if (length > 0.000001) {
      vector.X = vector.X / length;
      vector.Y = vector.Y / length;
    }
  }

  private getVectorLength(vector: Vector): number {
    return Math.sqrt(vector.X * vector.X + vector.Y * vector.Y);
  }

  private getDegreesFromRadians(angle: number): number {
    return Math.round(57.295779513 * angle);
  }
}
