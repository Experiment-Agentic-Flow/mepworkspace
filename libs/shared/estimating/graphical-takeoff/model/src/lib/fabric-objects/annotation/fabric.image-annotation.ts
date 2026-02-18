import { ImageAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricImageAnnotation = FabricAnnotationProperties<ImageAnnotation> & fabric.ConnectImage;
