import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroupType,
  AnnotationPropertiesToUpdate,
  AvoidanceAreaAnnotationGroup,
  CircleStyle,
} from '@hcworkspace/shared/estimating/annotations/model';
import { getStyleOpacity, LinePatternProvider } from '@hcworkspace/shared/estimating/annotations/util';
import { Logger } from '@hcworkspace/shared/utilities/logger';

@Component({
  selector: 'mep-annotation-style',
  templateUrl: './annotation-style.component.html',
  styleUrls: ['./annotation-style.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AnnotationStyleComponent {
  readonly selectedAnnotationStyleId$ = this.annotationsFacade.selectedAnnotationStyleId$;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private annotationStylesApi: AnnotationStylesApi,
    private logger: Logger
  ) {}

  onSelectedAnnotationStyleChanged(styleId: string) {
    const style = this.annotationStylesApi.jobStyles().find((s) => s.id === styleId);
    if (!style) {
      this.logger.error(`Style with id ${styleId} not found.`);
      return;
    }

    this.annotationsFacade.scheduleAnnotationGroupsUpdate(
      this.annotationsFacade.selectedAnnotationGroups(),
      (group) => {
        const groupType = group.annotations[0].groupType;

        const props: AnnotationPropertiesToUpdate = { styleId };
        if (
          groupType === AnnotationGroupType.lineHighlighter ||
          groupType === AnnotationGroupType.freehandHighlighter
        ) {
          props.baseStroke = style.highlighterColor;
          props.strokeWidth = style.highlighterWidth;
        } else if (groupType === AnnotationGroupType.pathway) {
          props.baseFill = style.fillColor;
          props.baseVertexStroke = style.pointColor;
          props.baseStroke = style.lineColor;
          props.radius = style.pointSize;
          props.strokeWidth = style.strokeWidth;
        } else if (groupType === AnnotationGroupType.avoidanceArea) {
          props.baseFill = style.fillColor;
          props.baseVertexStroke = style.pointColor;
          props.baseStrokeDashArray = LinePatternProvider.getStrokeDashArrayFromLinePatternType(style.linePattern);
          props.strokeWidth = style.strokeWidth;
          props.opacity = getStyleOpacity(style);
          props.customDescription = style.annotationDescription
            ? style.annotationDescription
            : (group as AvoidanceAreaAnnotationGroup).customDescription;
        } else if (groupType === AnnotationGroupType.circle) {
          props.baseFill = style.fillColor;
          props.baseVertexStroke = style.pointColor;
          props.opacity = getStyleOpacity(style);
          props.strokeWidth = style.strokeWidth;
        } else if (groupType === AnnotationGroupType.note) {
          props.baseFill = style.fillColor;
        } else {
          props.baseFill = style.fillColor;
          props.baseStroke = style.lineColor;
          props.baseStrokeDashArray = LinePatternProvider.getStrokeDashArrayFromLinePatternType(style.linePattern);
          props.baseVertexStroke = style.pointColor;
          props.circleStyle = style.pointStyle as CircleStyle;
          props.customDescription = style.annotationDescription;
          props.opacity = getStyleOpacity(style);
          props.pointText = style.pointText;
          props.radius = style.pointSize;
          props.strokeWidth = style.strokeWidth;
          props.symbolPointId = style.symbolPointId;
        }

        this.annotationsFacade.updateHelper.updateGroup_setProperties(group, props);
      }
    );
  }
}
