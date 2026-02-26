import { Observable } from 'rxjs';
import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';

export abstract class AutomaticFittingsApi {
  abstract readonly isFittingGenerationEnabled$: Observable<boolean>;
  abstract readonly connectorToSolve$: Observable<any>;
  abstract readonly lineSegments$: Observable<any>;
  abstract readonly fittingsSolutions$: Observable<any>;

  //add connector with associated line segment and group information
  abstract addConnector(
    connector: LengthTakeoffCircleAnnotation,
    lineSegment: LengthTakeoffLineAnnotation,
    groupInformation: { id: string; description: string }
  ): void;

  abstract removeLastConnector(hasBend: boolean, connectorId?: string, lineId?: string): void;
  abstract setNextConnector(nextConnector: LengthTakeoffCircleAnnotation): void;
  abstract clearSolutionsFromState(): void;

  abstract getBendAngle(line1: LengthTakeoffLineAnnotation, line2: LengthTakeoffLineAnnotation): number;
}
