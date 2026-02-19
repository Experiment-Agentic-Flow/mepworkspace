import { LinkedViewAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricLinkedViewAnnotation = FabricAnnotationProperties<LinkedViewAnnotation> & fabric.LinkedView;
