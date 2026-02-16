import { PenAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricPenAnnotation = Omit<FabricAnnotationProperties<PenAnnotation>, 'penPath'> & fabric.Path;
