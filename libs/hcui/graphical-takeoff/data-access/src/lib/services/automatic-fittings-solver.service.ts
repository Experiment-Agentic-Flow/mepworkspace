/* eslint-disable @typescript-eslint/naming-convention */
import { Inject, Injectable } from '@angular/core';
import { Catalog, EstimateLineItem, ItemMeasureType, Origin } from '@hcworkspace/data-models/estimate-models';
import { Vector } from '@hcworkspace/hcui/graphical-takeoff/model';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { Observable, of } from 'rxjs';
// import { NodeSolverService } from './nodesolver.service';
import { LogsFacade } from '@hcworkspace/logger';
import { catchError } from 'rxjs/operators';
import { GraphicalTakeoffConfig } from '../config/GraphicalTakeoffConfig';
import { GraphicalTakeoffConfigService } from '../config/GraphicalTakeoffConfigService';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class AutomaticFittingsSolverService {
  private headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept-Language': 'en-US',
    'X-Application': 'EstimationConstruct',
  });
  private readonly apiUri: string;
  jsonNode90 = {
  "Elements": [
    {
      "Connectors": [
        {
          "$id": "1",
          "ConnectionIds": [],
          "Id": "8056731e-17ac-48a7-80a6-70d8eac6e0fd.0",
          "PropertySet": {
            "direction": {
              "X": 1.0,
              "Y": -1.2246467991473532E-16,
              "Z": 6.123233995736766E-17
            },
            "origin": {
              "X": -27.999999999999932,
              "Y": 2.4169116296516188E-13,
              "Z": 750.0
            },
            "diameter": 42.0,
            "connectionType": 13,
            "systemType": ""
          }
        }
      ],
      "Id": "8056731e-17ac-48a7-80a6-70d8eac6e0fd",
      "PropertySet": {
        "category": 9,
        "trimbleId": "7c23d661-e15f-4909-9af1-268d10859711",
        "pipeLength": 10,
        "isInputElement": true
      }
    },
    {
      "Connectors": [
        {
          "$id": "2",
          "ConnectionIds": [],
          "Id": "0de8108f-91b3-43d5-b339-3648c0fbdf09.0",
          "PropertySet": {
            "direction": {
              "X": 0.0,
              "Y": 0.0,
              "Z": 1.0
            },
            "origin": {
              "X": -27.999999999999932,
              "Y": 2.4169116296516188E-13,
              "Z": 750.0
            },
            "diameter": 42.0,
            "connectionType": 13,
            "systemType": ""
          }
        }
      ],
      "Id": "0de8108f-91b3-43d5-b339-3648c0fbdf09",
      "PropertySet": {
        "category": 9,
        "trimbleId": "7c23d661-e15f-4909-9af1-268d10859711",
        "pipeLength": 210,
        "isInputElement": true
      }
    }
  ],
  "Id": "993920f4-ab47-43f9-955c-526307702ff0",
  "PropertySet": {
    "productLines": [
      "Copper",
      "Copper"
    ],
    "intersectionPoint": {
      "X": -27.999999999999932,
      "Y": 2.4169116296516188E-13,
      "Z": 750.0
    },
    "allowGenericSolution": true
  }
};

jsonNode45 = {
  "Elements": [
    {
      "Connectors": [
        {
          "$id": "1",
          "ConnectionIds": [],
          "Id": "8056731e-17ac-48a7-80a6-70d8eac6e0fd.0",
          "PropertySet": {
            "direction": {
              "X":-0.70710678118,
              "Y":0.70710678118,
              "Z": 0.0
            },
            "origin": {
              "X": -27.999999999999932,
              "Y": 2.4169116296516188E-13,
              "Z": 750.0
            },
            "diameter": 42.0,
            "connectionType": 13,
            "systemType": ""
          }
        }
      ],
      "Id": "8056731e-17ac-48a7-80a6-70d8eac6e0fd",
      "PropertySet": {
        "category": 9,
        "trimbleId": "7c23d661-e15f-4909-9af1-268d10859711",
        "pipeLength": 10,
        "isInputElement": true
      }
    },
    {
      "Connectors": [
        {
          "$id": "2",
          "ConnectionIds": [],
          "Id": "0de8108f-91b3-43d5-b339-3648c0fbdf09.0",
          "PropertySet": {
            "direction": {
              "X": 1.0,
              "Y": 0.0,
              "Z": 0.0
            },
            "origin": {
              "X": -27.999999999999932,
              "Y": 2.4169116296516188E-13,
              "Z": 750.0
            },
            "diameter": 42.0,
            "connectionType": 13,
            "systemType": ""
          }
        }
      ],
      "Id": "0de8108f-91b3-43d5-b339-3648c0fbdf09",
      "PropertySet": {
        "category": 9,
        "trimbleId": "7c23d661-e15f-4909-9af1-268d10859711",
        "pipeLength": 210,
        "isInputElement": true
      }
    }
  ],
  "Id": "993920f4-ab47-43f9-955c-526307702ff0",
  "PropertySet": {
    "productLines": [
      "Copper",
      "Copper"
    ],
    "intersectionPoint": {
      "X": -27.999999999999932,
      "Y": 2.4169116296516188E-13,
      "Z": 750.0
    },
    "allowGenericSolution": true
  }
};


  constructor(
    // @Inject(GraphicalTakeoffConfigService) private env: GraphicalTakeoffConfig,
    private logsFacade: LogsFacade,
    public http: HttpClient,
    private translocoService: TranslocoService
  ) {}

  public getNode(message: any): Observable<any> {
    // const url = this.env.nodesolverURI + `/api/v1/nodesolver/nodes`;

    const url = `https://dev-nodesolverws.mepdevelopment.com/api/v1/nodesolver/nodes`;
    return this.http
      .post(url, message, { headers: this.headers })
      .pipe(catchError(this.handleError('get nodes', null)));
    // return;
  }

  /**
   * Handle Http operation that failed.
   * Let the app continue.
   * @param operation - name of the operation that failed
   * @param result - optional value to return as the observable result
   */
  private handleError<T>(operation: string, result?: T) {
    return (error: any): Observable<T> => {
      // TODO: send the error to remote logging infrastructure
      console.error(error); // log to console instead

      // TODO: better job of transforming error for user consumption
      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
      // Let the app keep running by returning an empty result.
      return of(result as T);
    };
  }

  generateAutomaticFittings(
    annotationGroup: AnnotationGroup,
    estimateLineItem: EstimateLineItem
  ): Observable<EstimateLineItem[]> {
    if (annotationGroup == null || annotationGroup.annotations == null || annotationGroup.annotations.length === 0) {
      return of([]);
    }
    if (estimateLineItem == null) {
      return of([]);
    }

    const connectorPoints = this.getConnectorPoints(annotationGroup);
    const lineItemsBends: EstimateLineItem[] = [];

    connectorPoints.forEach((connectorPoint) => {
      //get the connected lines
      const annotationLines: Annotation[] = [];
      connectorPoint.connectionIds.forEach((connectionId) => {
        annotationLines.push(annotationGroup.annotations.find((annotation) => annotation.id === connectionId.lineId));
      });

      const bendAngle = this.getBendAngle(annotationLines[0], annotationLines[1]);
      let angleFromNs = null;
      let nameFromNs = null;

      if (bendAngle > 0) {
        ({ nameFromNs, angleFromNs } = this.getDetailFromNodeSolver(bendAngle, nameFromNs, angleFromNs));

        const lineItemBendSolution = this.getLineItemBendSolution(
          angleFromNs ?? bendAngle,
          annotationGroup.id,
          connectorPoint.id,
          estimateLineItem,
          nameFromNs
        );


        lineItemsBends.push(lineItemBendSolution);
      }
    });

    return of(lineItemsBends);
  }

  private getDetailFromNodeSolver(bendAngle: number, nameFromNs: any, angleFromNs: any) {
    const jsonNode = this.getNodeByAngle(bendAngle);
    const nodeStatus = this.getNode(jsonNode);

    nodeStatus.subscribe((node) => {
      node.solutions.forEach((solution) => {
        solution.elements.forEach((element) => {
          if (nameFromNs === null &&
            element.propertySet.categoryName !== undefined &&
            element.propertySet.categoryName !== null) {
            nameFromNs = element.propertySet.categoryName;
          }
          if (angleFromNs === null && element.propertySet.angle !== undefined && element.propertySet.angle !== null) {
            angleFromNs = element.propertySet.angle;
          }

        });
      });
    });
    return { nameFromNs, angleFromNs };
  }

  private getNodeByAngle(bendAngle: number) {
    let jsonNode = this.jsonNode90;
    if (bendAngle === 45) {
      jsonNode = this.jsonNode45;
    }
    return jsonNode;
  }

  private getLineItemBendSolution(
    bendAngle: number,
    annotationGroupId: string,
    annotationId: string,
    estimateLineItem: EstimateLineItem,
    itemType
  ): EstimateLineItem {
    let itemDescription = `${this.translocoService.translate(
      'graphicalTakeoff.automaticFittings.bend'
    )} ${bendAngle} ${this.translocoService.translate('graphicalTakeoff.automaticFittings.degree')} | ${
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
      drawingName: estimateLineItem.drawingName,
      estimateId: estimateLineItem.estimateId,
      id: Guid.create().toString(),
      isAutomaticFitting: true,
      isAssembly: false,
      itemDescription: itemDescription,
      itemId: null,
      itemType: itemType ?? '',
      labor: 0,
      laborTotal: 0,
      manufacturer: '',
      material: '',
      measureType: ItemMeasureType.Count,
      netPrice: 0,
      origin: Origin.Automatic,
      priceQuantity: 1,
      laborQuantity: 1,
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
  }

  private getConnectorPoints(annotationGroup: AnnotationGroup): Annotation[] {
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

  private getBendAngle(line1: any, line2: any): number {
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
