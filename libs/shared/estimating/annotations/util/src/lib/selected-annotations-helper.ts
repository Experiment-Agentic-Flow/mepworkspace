import { Injectable } from '@angular/core';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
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

    if (this.areHighlighterAnnotations(selectedAnnotationGroup, selectedAnnotations)) {
      const lineIds = this.getDistinctLineIds(selectedAnnotations);
      if (lineIds.length > 0) {
        newSelectedAnnotationIds = lineIds;
        selectedAnnotations = this.filterAnnotationsByIds(selectedAnnotationGroup, lineIds);
      }
    }

    return { selectedAnnotations, selectedAnnotationIds: newSelectedAnnotationIds };
  }

  private areHighlighterAnnotations(
    selectedAnnotationGroup?: AnnotationGroup,
    selectedAnnotations?: Annotation[]
  ): boolean {
    return (
      selectedAnnotationGroup &&
      selectedAnnotations.length > 0 &&
      selectedAnnotations[0]?.type === AnnotationType.circle &&
      selectedAnnotations[0]?.groupType === AnnotationGroupType.lineHighlighter
    );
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
