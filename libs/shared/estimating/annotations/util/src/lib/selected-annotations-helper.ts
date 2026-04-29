import { Injectable } from '@angular/core';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  ArrowAnnotation,
  ArrowCircleAnnotation,
  ArrowTriangleAnnotation,
  LengthTakeoffCircleAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';

@Injectable({
  providedIn: 'root',
})
export class SelectedAnnotationsHelper {
  getSelectedAnnotations(
    selectedAnnotationGroup?: AnnotationGroup,
    selectedAnnotationIds?: string[]
  ): {
    selectedAnnotations: Annotation[];
    selectedAnnotationIds: string[];
  } {
    let selectedAnnotations = this.filterAnnotationsByIds(selectedAnnotationGroup, selectedAnnotationIds || []);
    let newSelectedAnnotationIds = [...(selectedAnnotationIds || [])];

    const firstSelectedAnnotation = selectedAnnotations[0];

    if (!firstSelectedAnnotation) {
      return { selectedAnnotations: [], selectedAnnotationIds: [] };
    }

    const groupType = firstSelectedAnnotation.groupType;

    switch (groupType) {
      case AnnotationGroupType.dimension: {
        const line = selectedAnnotationGroup?.annotations.find((annotation) => annotation.type === AnnotationType.line);

        if (line && !newSelectedAnnotationIds.includes(line.id)) {
          newSelectedAnnotationIds = [...selectedAnnotationIds, line.id];
          selectedAnnotations = this.filterAnnotationsByIds(selectedAnnotationGroup, newSelectedAnnotationIds);
        }
        break;
      }
      case AnnotationGroupType.lengthTakeoff: {
        const lengthTakeoffAnnotations = selectedAnnotations as LengthTakeoffCircleAnnotation[];

        const lineIds = new Set<string>();

        for (let i = 0; i < lengthTakeoffAnnotations.length - 1; i++) {
          const currentAnnotation = lengthTakeoffAnnotations[i];
          const nextAnnotation = lengthTakeoffAnnotations[i + 1];

          const { connectionIds } = currentAnnotation;
          const { connectionIds: nextConnectionIds } = nextAnnotation;

          connectionIds.forEach((connection) => {
            if (
              nextConnectionIds &&
              nextConnectionIds.some((nextConnection) => nextConnection.lineId === connection.lineId)
            ) {
              lineIds.add(connection.lineId);
            }
          });
        }

        if (lineIds.size > 0) {
          newSelectedAnnotationIds = [...selectedAnnotationIds, ...lineIds];
          selectedAnnotations = this.filterAnnotationsByIds(selectedAnnotationGroup, newSelectedAnnotationIds);
        }
        break;
      }
      case AnnotationGroupType.lineHighlighter: {
        if (firstSelectedAnnotation.type === AnnotationType.circle) {
          const lineIds = this.getDistinctLineIds(selectedAnnotations);

          if (lineIds.length > 0) {
            newSelectedAnnotationIds = lineIds;
            selectedAnnotations = this.filterAnnotationsByIds(selectedAnnotationGroup, lineIds);
          }
        }
        break;
      }
      case AnnotationGroupType.arrow: {
        const arrowAnnotations = selectedAnnotations as ArrowAnnotation[];

        const lineIds = arrowAnnotations
          .filter(
            (annotation): annotation is ArrowTriangleAnnotation | ArrowCircleAnnotation => 'connectionIds' in annotation
          )
          .reduce((acc, annotation) => acc.concat(annotation.connectionIds), [])
          .map((c) => c.lineId);

        if (lineIds.length > 0) {
          newSelectedAnnotationIds = [
            ...new Set(selectedAnnotations.map((annotation) => annotation.id).concat(lineIds)).values(),
          ];
          selectedAnnotations = this.filterAnnotationsByIds(selectedAnnotationGroup, newSelectedAnnotationIds);
        }
        break;
      }
      default:
        break;
    }

    return { selectedAnnotations, selectedAnnotationIds: newSelectedAnnotationIds };
  }

  private getDistinctLineIds(selectedAnnotations: Annotation[]): string[] {
    return selectedAnnotations
      .map((annotation, index) => this.getConnectionId(annotation, index, selectedAnnotations.length))
      .map((connection) => connection?.lineId)
      .filter((lineId) => lineId)
      .filter((value, index, self) => self.indexOf(value) === index); // distinct values
  }

  private getConnectionId(annotation: Annotation, index: number, totalAnnotations: number) {
    if ('connectionIds' in annotation) {
      const { connectionIds } = annotation;
      if (connectionIds.length > 1) {
        if (index === totalAnnotations - 1 && totalAnnotations > 1) {
          return connectionIds.find((c) => c.attach === 'end');
        }
        return connectionIds.find((connection) => connection.attach === 'start');
      }
      return connectionIds[0];
    }
    return null;
  }

  private filterAnnotationsByIds(selectedAnnotationGroup: AnnotationGroup, ids: string[]): Annotation[] {
    return selectedAnnotationGroup?.annotations.filter((a) => ids.includes(a.id)) || [];
  }
}
