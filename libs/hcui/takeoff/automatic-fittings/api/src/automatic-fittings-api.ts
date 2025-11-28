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

  abstract addConnector(
    connector: LengthTakeoffCircleAnnotation,
    lineSegment: LengthTakeoffLineAnnotation,
    groupInformation: { id: string; description: string }
  ): void;

  abstract removeLastConnector(hasBend: boolean): void;
  abstract clearSolutionsFromState(): void;

  abstract getBendAngle(line1: LengthTakeoffLineAnnotation, line2: LengthTakeoffLineAnnotation): number;
}
