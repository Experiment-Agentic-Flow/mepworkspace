import { Injectable } from '@angular/core';
import { Catalog, EstimateLineItem, ItemMeasureType, Origin } from '@hcworkspace/data-models/estimate-models';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, of } from 'rxjs';
import { Vector } from './vector.model';

@Injectable({ providedIn: 'root' })
export class AutomaticFittingsSolverService {
  constructor(private translocoService: TranslocoService,) {}

  generateAutomaticFittings(
    annotationGroup: AnnotationGroup,
    estimateLineItem: EstimateLineItem
  ): Observable<EstimateLineItem[]> {
    //find the circles (connectorPoints) which indicates the bends locations
    //eventually extract into a different method
    let connectorPoints = annotationGroup?.annotations.filter((a) => a.type === 'circle');
    if (connectorPoints[connectorPoints.length - 1].counted) {
      connectorPoints = connectorPoints.slice(0, connectorPoints.length - 1);
    }
    if (connectorPoints[0].counted) {
      connectorPoints = connectorPoints.slice(1);
    }
    connectorPoints = connectorPoints.filter((c) => c.counted);

    const bends: EstimateLineItem[] = [];

    connectorPoints.forEach((connectorPoint) => {
      //get the connected lines
      const lines: Annotation[] = [];
      connectorPoint.connectionIds.forEach((connectionId) => {
        lines.push(annotationGroup.annotations.find((annotation) => annotation.id === connectionId.lineId));
      });

      const bendAngle = this.getBendAngle(lines[0], lines[1]);

      const lineItemSolution: EstimateLineItem = {
        annotationGroupId: annotationGroup.id,
        catalog: Catalog.Custom,
        discountMultiplier: 1,
        drawingId: estimateLineItem.drawingId,
        drawingName: estimateLineItem.drawingName,
        estimateId: estimateLineItem.estimateId,
        id: null,
        isAssembly: false,
        itemDescription: `${this.translocoService.translate('graphicalTakeoff.automaticFittings.bend')} ${bendAngle} ${this.translocoService.translate('graphicalTakeoff.automaticFittings.degree')} ${estimateLineItem.itemDescription} ${estimateLineItem.sizeString}`,
        itemId: null,
        itemType: '',
        labor: 0,
        laborTotal: 0,
        manufacturer: '',
        material: '',
        measureType: ItemMeasureType.Count,
        netPrice: 0,
        origin: Origin.Automatic,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1',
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

      bends.push(lineItemSolution);
    });

    return of(bends);
  }

  private getBendAngle(line1: any, line2: any): number {
    const vector1: Vector = {
      X: +line1.x2 - +line1.x1,
      Y: +line1.y2 - +line1.y1,
    };

    const vector2: Vector = {
      X: +line2.x2 - +line2.x1,
      Y: +line2.y2 - +line2.y1,
    };

    return this.getSmallestAngleBetweenVectors(vector1, vector2);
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
    const length = this.getLength(vector);
    if (length > 0.000001) {
      vector.X = vector.X / length;
      vector.Y = vector.Y / length;
    }
  }

  private getLength(vector: Vector) {
    return Math.sqrt(vector.X * vector.X + vector.Y * vector.Y);
  }

  private getDegreesFromRadians(angle: number) {
    return Math.round(57.295779513 * angle);
  }
}
