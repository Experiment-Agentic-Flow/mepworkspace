import {
  AnnotationGroupType,
  AnnotationType,
  ImageAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';

export type FabricImageAnnotation = UngroupedAnnotation<ImageAnnotation> & fabric.ConnectImage;

declare global {
  namespace fabric {
    class ConnectImage extends fabric.Image {
      readonly type: AnnotationType.connectImage;
      readonly groupType: AnnotationGroupType.image;
      connectFileId: string;
      _hasNoImage: boolean;

      static fromObject(object: any, callback?: any, forceAsync?: any): ConnectImage;
    }
  }
}
