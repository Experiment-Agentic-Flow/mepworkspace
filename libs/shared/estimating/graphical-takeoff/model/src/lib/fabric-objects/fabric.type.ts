import { AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';

export type FabricObjectType = AnnotationType | MiscFabricType;

/**
 * types of fabric objects that do not fit into another category (such as AnnotationType)
 */
export enum MiscFabricType {
  group = 'group',
  image = 'image',
  polygonCircle = 'polygonCircle',
  polygonWorkspaceCircle = 'polygonWorkspaceCircle',
  polyVertex = 'polyVertex',
  text = 'text',
  outline = 'outline',
}

declare global {
  namespace fabric {
    interface Image {
      type: MiscFabricType.image | AnnotationType.connectImage;
    }
    interface Text {
      type: MiscFabricType.text;
    }
    interface Group {
      type: MiscFabricType.group;
    }
    class AnnotationOutline extends fabric.Polygon {
      readonly type: MiscFabricType.outline;
      constructor();
      initialize(this: AnnotationOutline, points: any, options?: IPolylineOptions): any;
    }
  }
}
