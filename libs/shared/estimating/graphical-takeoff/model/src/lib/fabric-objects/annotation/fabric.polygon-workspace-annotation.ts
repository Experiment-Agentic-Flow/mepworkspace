import {
  AnnotationGroupType,
  AnnotationType,
  PolygonWorkspaceAnnotation,
  UngroupedAnnotation,
  WorkspaceDetailScale,
} from '@hcworkspace/shared/estimating/annotations/model';

export type FabricPolygonWorkspaceAnnotation = UngroupedAnnotation<PolygonWorkspaceAnnotation> &
  fabric.PolygonWorkspace;

declare global {
  namespace fabric {
    class PolygonWorkspace extends fabric.Polygon {
      type: AnnotationType.polygonWorkspace;
      groupType: AnnotationGroupType.polygonWorkspace;
      detailScale: WorkspaceDetailScale;
      label: string;
      fontSize: number;
      fontFamily: string;
      fontWeight: string;
      constructor(
        points: { x: number; y: number }[],
        options?: IPolylineOptions & { label?: string; fontSize?: number; fontFamily?: string; fontWeight?: string }
      );
    }
  }
}
