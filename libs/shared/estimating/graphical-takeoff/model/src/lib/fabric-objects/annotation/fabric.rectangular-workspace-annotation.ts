import {
  AnnotationGroupType,
  AnnotationType,
  RectangularWorkspaceAnnotation,
  UngroupedAnnotation,
  WorkspaceDetailScale,
} from '@hcworkspace/shared/estimating/annotations/model';

export type FabricRectangularWorkspaceAnnotation = UngroupedAnnotation<RectangularWorkspaceAnnotation> &
  fabric.RectangleWorkspace;

declare global {
  namespace fabric {
    class RectangleWorkspace extends fabric.Rect {
      type: AnnotationType.rectangularWorkspace;
      groupType: AnnotationGroupType.rectangularWorkspace;
      constructor(
        options?: IRectOptions & { label?: string; fontSize?: number; fontFamily?: string; fontWeight?: string }
      );
      detailScale: WorkspaceDetailScale;
      label: string;
      fontSize: number;
      fontFamily: string;
      fontWeight: string;
    }
  }
}
