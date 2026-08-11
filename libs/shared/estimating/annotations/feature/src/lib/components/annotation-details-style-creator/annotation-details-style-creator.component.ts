import { Component, ChangeDetectionStrategy } from '@angular/core';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  Annotation,
  AnnotationGroupType,
  AnnotationType,
  LineHighlighterAnnotation,
  LineHighlighterCircleAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { LinePatternProvider } from '@hcworkspace/shared/estimating/annotations/util';
import { Observable, combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Component({
  selector: 'mep-annotation-details-style-creator',
  templateUrl: './annotation-details-style-creator.component.html',
  styleUrls: ['./annotation-details-style-creator.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AnnotationDetailsStyleCreator {
  isStyleCreationModalVisible = false;
  isNewStyleNameDuplicate = false;
  newStyleCreatedName = '';
  private defaultStyle: Style;

  constructor(
    private stylesFacade: StylesFacade,
    private annotationsFacade: AnnotationsFacade
  ) {}

  openStyleCreationModal() {
    this.isStyleCreationModalVisible = true;
  }

  cancelStyleCreationModal() {
    this.isStyleCreationModalVisible = false;
    this.newStyleCreatedName = '';
    this.isNewStyleNameDuplicate = false;
  }

  private getCorrespondentLineInHighlighterGroup(circleId: string): LineHighlighterAnnotation {
    let correspondingLine: LineHighlighterAnnotation;
    this.annotationsFacade.selectedAnnotationGroup$.pipe(take(1)).subscribe((selectedAnnotationGroup) => {
      const correspondingCircle = selectedAnnotationGroup.annotations.find(
        (circle) => circle.id === circleId
      ) as LineHighlighterCircleAnnotation;

      const lineStartingFromCircleId = correspondingCircle.connectionIds.find(
        (connection) => connection.attach === 'start'
      )?.lineId;

      if (lineStartingFromCircleId) {
        correspondingLine = selectedAnnotationGroup.annotations.find(
          (line) => line.id === lineStartingFromCircleId
        ) as LineHighlighterCircleAnnotation;
      } else {
        const lineEndingInCircleId = correspondingCircle.connectionIds.find(
          (connection) => connection.attach === 'end'
        )?.lineId;

        correspondingLine = selectedAnnotationGroup.annotations.find(
          (line) => line.id === lineEndingInCircleId
        ) as LineHighlighterCircleAnnotation;
      }
    });

    return correspondingLine;
  }

  saveStyle() {
    const selectedAnnotationStyle$: Observable<Style> = combineLatest([
      this.annotationsFacade.selectedAnnotationStyleId$,
      this.stylesFacade.jobStyles$,
    ]).pipe(
      map(([selectedAnnotationStyleId, jobStyles]) => {
        return jobStyles.find((style) => style.id === selectedAnnotationStyleId);
      })
    );

    this.stylesFacade.jobStyles$.pipe(take(1)).subscribe((jobStyles) => {
      this.isNewStyleNameDuplicate = jobStyles.some((jobStyle) => jobStyle.name === this.newStyleCreatedName);
      this.defaultStyle = jobStyles.find((style) => style.id === 'default');
    });

    combineLatest([this.annotationsFacade.selectedAnnotation$, selectedAnnotationStyle$])
      .pipe(take(1))
      .subscribe(([selectedAnnotation, selectedAnnotationStyle]) => {
        if (!this.isNewStyleNameDuplicate && this.newStyleCreatedName.trim()) {
          let annotationProperties: Partial<Style>;
          if (
            selectedAnnotation.groupType === AnnotationGroupType.lineHighlighter &&
            selectedAnnotation.type === AnnotationType.circle
          ) {
            const correspondingLine = this.getCorrespondentLineInHighlighterGroup(selectedAnnotation.id);
            annotationProperties = this.getStylePropertiesFromAnnotation(correspondingLine);
          } else {
            annotationProperties = this.getStylePropertiesFromAnnotation(selectedAnnotation);
          }

          // When delete a style from the styles list and that style was selected for an annotation, the "Style
          // Preset" section in Annotation Details side panel would be empty. If the "Style
          // Preset" is empty, take all the missing properties from the default style.
          let styleToCreate: Style;
          selectedAnnotationStyle
            ? (styleToCreate = { ...selectedAnnotationStyle, ...annotationProperties })
            : (styleToCreate = { ...this.defaultStyle, ...annotationProperties });

          this.stylesFacade.createJobStyle(styleToCreate);
          this.isStyleCreationModalVisible = false;
          this.newStyleCreatedName = '';
        }
      });
  }

  private convertOpacityToTransparency(opacity: number) {
    return 100 - opacity * 100;
  }

  private getStylePropertiesFromAnnotation(annotation: Annotation): Partial<Style> {
    const result: Partial<Style> = {};

    if ('circleStyle' in annotation && annotation.circleStyle) {
      result.pointStyle = annotation.circleStyle;
    }
    if (
      'strokeWidth' in annotation &&
      annotation.groupType === AnnotationGroupType.lineHighlighter &&
      annotation.strokeWidth
    ) {
      result.highlighterWidth = annotation.strokeWidth;
      result.strokeWidth = annotation.strokeWidth;
    } else if ('strokeWidth' in annotation && annotation.strokeWidth) {
      result.strokeWidth = annotation.strokeWidth;
    }
    if (
      'baseStrokeDashArray' in annotation &&
      annotation.groupType === AnnotationGroupType.lengthTakeoff &&
      annotation.baseStrokeDashArray
    ) {
      result.linePattern = LinePatternProvider.getLinePatternFromStrokeDashArray(
        annotation.baseStrokeDashArray
      ).linePatternType;
    }
    if ('radius' in annotation && annotation.radius) {
      result.pointSize = annotation.radius;
    }
    if (
      'baseStroke' in annotation &&
      (annotation.groupType === AnnotationGroupType.lineHighlighter ||
        annotation.groupType === AnnotationGroupType.freehandHighlighter) &&
      annotation.baseStroke
    ) {
      result.highlighterColor = annotation.baseStroke;
      result.lineColor = annotation.baseStroke;
    } else if ('baseStroke' in annotation && annotation.baseStroke) {
      result.lineColor = annotation.baseStroke;
    }
    if ('pointText' in annotation && annotation.pointText) {
      result.pointText = annotation.pointText;
    }
    if ('opacity' in annotation && annotation.opacity) {
      result.transparency = this.convertOpacityToTransparency(annotation.opacity);
    }
    if ('baseVertexStroke' in annotation && annotation.baseVertexStroke) {
      result.pointColor = annotation.baseVertexStroke;
    }
    if ('baseFill' in annotation && annotation.baseFill) {
      result.fillColor = annotation.baseFill;
    }
    if ('symbolPointId' in annotation && annotation.symbolPointId) {
      result.symbolPointId = annotation.symbolPointId;
    }
    result.id = null;
    result.name = this.newStyleCreatedName;

    return result;
  }

  onContentReady(e) {
    const contentElement = e.component.content();
    if (e.element.id === 'style-creation-popup-id') {
      // // by removing the 'dx-popup-normal' class we remove padding = 16px on dx-popup container
      contentElement.parentElement.classList.remove('dx-popup-normal');
    }
  }
}
