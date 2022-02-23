export interface AnnotationGroupIdByDrawingId {  
  drawingId: string;
  annotationGroupId: string;
}

export interface AnnotationGroupIdsByDrawingIds {  
  items: AnnotationGroupIdByDrawingId[]
}
