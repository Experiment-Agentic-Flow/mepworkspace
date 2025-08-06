import { Injectable } from '@angular/core';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { Vector } from '@hcworkspace/takeoff/graphical/model';
import { TranslocoService } from '@jsverse/transloco';
import { Guid } from 'guid-typescript';

@Injectable({ providedIn: 'root' })
export class AutomaticFittingsSolverService {
  constructor(private translocoService: TranslocoService) {}

  getLineItemPartialSolution(
    bendAngle: number,
    annotationGroupId: string,
    annotationId: string,
    drawingId: string
  ): Partial<EstimateLineItem> {

    let itemDescription = `${this.translocoService.translate(
      'takeoffAutomaticFittings.automaticFittings.bend'
    )} ${bendAngle} ${this.translocoService.translate('takeoffAutomaticFittings.automaticFittings.degree')}`;

    return {
      annotationGroupId: annotationGroupId,
      annotationId: annotationId,
      annotationProperties: {
        annotationSourceName: null
      },
      catalog: Catalog.Custom,
      discountMultiplier: 1,
      drawingId: drawingId,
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
      unitPrice: 0
    };
  }

  getBendAngle(line1: LengthTakeoffLineAnnotation, line2: LengthTakeoffLineAnnotation): number {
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
