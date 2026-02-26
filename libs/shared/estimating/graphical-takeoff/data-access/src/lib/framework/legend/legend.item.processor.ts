import { Injectable } from '@angular/core';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationWith,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
  ManualCountTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { TranslocoService } from '@jsverse/transloco';
import { fabric } from 'fabric';
import { sortBy } from 'lodash';

export interface LegendItem {
  estimator: string;
  quantity: number;
  type: {
    key: 'connectedLine' | 'pointGroup' | '';
    value: string;
  };
  description: string[];
  showQuantity: boolean;
  svgShapes: {
    svg: string;
    svgType: 'line' | 'circle';
  }[];
  style: { type: string; style: any }[];
}

@Injectable({
  providedIn: 'root',
})
export class LegendItemProcessor {
  private readonly annotationTypes = { circle: 'circle' as const, line: 'line' as const };
  private readonly lowerCaseRowMax = 75;
  private readonly upperCaseRowMax = 58;
  private readonly maxRadius = 12;
  private readonly maxStrokeWidth = 12;
  private readonly styleLineLength = 75;

  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private translocoService: TranslocoService
  ) {}

  /**
   * Creates an array of legend items based on an array of annotation groups.
   */
  generateLegendItems(annotationGroups: AnnotationGroup[]) {
    const legendItems: LegendItem[] = [];

    annotationGroups.forEach((annotationGroup) => {
      if (annotationGroup.annotations.length > 0) {
        const item = this.buildLegendItem(annotationGroup);
        if (item) {
          legendItems.push(item);
        }
      }
    });

    return legendItems;
  }

  /**
   * Build a legend item based on a group of filtered annotations.
   * Requirements: same user, same takeoff, same group type
   */
  private buildLegendItem(annotationGroup: AnnotationGroup) {
    const { annotations } = annotationGroup;
    const firstAnnotation = annotations[0];

    const legendItem: LegendItem = {
      estimator: '',
      quantity: 0,
      type: { key: '', value: '' },
      description: [''],
      showQuantity: firstAnnotation.groupType === AnnotationGroupType.lengthTakeoff,
      svgShapes: [],
      style: this.readStyle(annotations),
    };

    if (!this.trySetBasicPropertiesFromGroup(annotationGroup, legendItem)) {
      return undefined;
    }

    this.setSvgAnnotation(firstAnnotation, legendItem);

    this.setDescriptionFromGroup(annotationGroup, legendItem);

    const quantities = this.annotationQuantityProcessor.getIndividualGroupQuantities(annotationGroup);

    if (legendItem.type.key === AnnotationGroupType.lengthTakeoff) {
      legendItem.quantity = quantities.countedLength;
    } else if (legendItem.type.key === AnnotationGroupType.manualCountTakeoff) {
      legendItem.quantity = quantities.countedCount;
    }

    if (legendItem.quantity === 0) {
      return undefined;
    }
    return legendItem;
  }

  /**
   * Generates an svg preview mock based on the annotation's group type.
   */
  private setSvgAnnotation(currentAnnotation: Annotation, legendItem: LegendItem) {
    if (!legendItem.svgShapes || legendItem.svgShapes.length <= 0) {
      this.buildLegendItemSvg(legendItem, currentAnnotation.groupType);
    }
  }

  private buildLegendItemSvg(legendItem: LegendItem, groupType: string) {
    const styleMap = legendItem.style;
    //add annotations
    switch (groupType) {
      case AnnotationGroupType.autoCountTakeoff:
      case AnnotationGroupType.manualCountTakeoff: {
        legendItem.svgShapes.push(this.buildSvgShape(styleMap, this.annotationTypes.circle));
        break;
      }
      case AnnotationGroupType.lengthTakeoff: {
        legendItem.svgShapes.push(this.buildSvgShape(styleMap, this.annotationTypes.line));
        legendItem.svgShapes.push(this.buildSvgShape(styleMap, this.annotationTypes.circle));
        break;
      }
    }
  }

  /**
   * Generates an svg string based on provided annotation type and legend item style map.
   */
  private buildSvgShape(styleMap: LegendItem['style'], type: 'line' | 'circle') {
    const result = {
      svg: '',
      svgType: type,
    };

    const styleByType = styleMap.find((styleItem) => styleItem.type === type);
    const style = styleByType.style;

    let fabricObject: fabric.Object;
    switch (type) {
      case this.annotationTypes.line:
        fabricObject = new fabric.Line([0, 0, this.styleLineLength, 0], style);
        result.svg = fabricObject.toSVG();
        break;
      case this.annotationTypes.circle:
        fabricObject = new fabric.Circle(style);
        result.svg = fabricObject.toSVG();
        break;
    }

    return result;
  }

  /**
   * Takes the annotation group's description and attaches it to the legend item.
   */
  private setDescriptionFromGroup(annotationGroup: AnnotationGroup, legendItem: LegendItem) {
    const description =
      ('description' in annotationGroup && annotationGroup.description) ||
      ('customDescription' in annotationGroup && annotationGroup.customDescription);
    if (!description) {
      return;
    }

    let maxRowLength = this.lowerCaseRowMax;
    let textChunks = [];

    if (description.toUpperCase() === description) {
      maxRowLength = this.upperCaseRowMax;
    }

    if (description.length > maxRowLength) {
      textChunks = this.splitDescription(description, maxRowLength);
    } else {
      textChunks.push(description);
    }

    legendItem.description = textChunks;
  }

  /**
   * Splits received description by space character in maxRowLength sized chunks.
   * @param maxRowLength size of chunk
   */
  private splitDescription(description: string, maxRowLength: number) {
    const textChunks = [];

    //TODO: add case for one super long word like: aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
    const words = description.split(' ');
    let chunk = '';

    words.forEach((word) => {
      if ((chunk + word).length <= maxRowLength) {
        chunk += word + ' ';
      } else {
        textChunks.push(chunk);
        chunk = '';
        chunk += word + ' ';
      }
    });

    if (chunk && chunk.length > 0) {
      textChunks.push(chunk);
    }

    return textChunks;
  }

  /**
   * Sets the legend item's view type and estimator's initials from annotation group.
   * @returns true if properties were set, false otherwise.
   */
  private trySetBasicPropertiesFromGroup(annotationGroup: AnnotationGroup, legendItem: LegendItem) {
    const firstAnnotation = annotationGroup.annotations[0];

    if (!firstAnnotation.groupType) {
      return false;
    }

    if (!annotationGroup.user?.name) {
      return false;
    }

    if (!legendItem.type.key) {
      legendItem.type.key = this.convertToLegendType(firstAnnotation.groupType);
      switch (legendItem.type.key) {
        case 'pointGroup':
        default: {
          legendItem.type.value = this.translocoService.translate(
            `sharedGraphicalTakeoffFeature.canvas.legend.itemCount`
          );
          break;
        }
        case AnnotationGroupType.lengthTakeoff: {
          legendItem.type.value = this.translocoService.translate(
            `sharedGraphicalTakeoffFeature.canvas.legend.itemLength`
          );
          break;
        }
      }
    }

    if (!legendItem.estimator) {
      legendItem.estimator = this.extractInitials(annotationGroup.user.name);
    }

    return true;
  }

  private extractInitials(userName: string) {
    let initials = '';

    const chunks = userName.split(' ');
    chunks.forEach((chunk) => {
      initials += chunk.charAt(0).toUpperCase() + '.';
    });

    return initials;
  }

  private convertToLegendType(type: string): 'connectedLine' | 'pointGroup' {
    switch (type) {
      case AnnotationGroupType.lengthTakeoff: {
        return 'connectedLine';
      }
      case AnnotationGroupType.manualCountTakeoff:
      case AnnotationGroupType.autoCountTakeoff:
      default: {
        return 'pointGroup';
      }
    }
  }

  /**
   * Reads style from annotations' raw shapes and returns it.
   */
  private readStyle(annotations: Annotation[]) {
    const styleVoteMap = this.extractStyleVoteMap(annotations);
    const styleMap: { type: string; style: any }[] = [];

    styleVoteMap.forEach((voteMapItem) => {
      const sortedStyles = sortBy(voteMapItem.styles, (x) => x.votes);
      const votedStyle = sortedStyles[voteMapItem.styles.length - 1].style;
      styleMap.push({ type: voteMapItem.type, style: JSON.parse(votedStyle) });
    });

    return styleMap;
  }

  private extractStyleVoteMap(annotations: Annotation[]) {
    const voteMap: { type: 'circle' | 'line'; styles: { style: string; votes: number }[] }[] = [];

    annotations.forEach((annotation) => this.readAnnotationStyle(voteMap, annotation));

    return voteMap;
  }

  /**
   * Reads style from annotation based on models.
   */
  private readAnnotationStyle(
    voteMap: { type: 'circle' | 'line'; styles: { style: string; votes: number }[] }[],
    annotation: Annotation
  ) {
    const lineStyleModel = {
      type: this.annotationTypes.line,
      properties: ['stroke', 'strokeWidth', 'strokeDashArray'],
      annotationPropertiesToRead: [
        'baseStroke',
        'strokeWidth',
        'baseStrokeDashArray',
      ] as (keyof LengthTakeoffLineAnnotation)[],
    };
    const circleStyleModel = {
      type: this.annotationTypes.circle,
      properties: [
        'stroke',
        'strokeWidth',
        'fill',
        'radius',
        'circleStyle',
        'symbolPointId',
        'angle',
        'flipX',
        'flipY',
      ],
      annotationPropertiesToRead: [
        'baseVertexStroke',
        'strokeWidth',
        'baseFill',
        'radius',
        'circleStyle',
        'symbolPointId',
        'angle',
        'flipX',
        'flipY',
      ],
    } as const;
    const styleModels = [circleStyleModel, lineStyleModel];

    styleModels.forEach((styleModel) => {
      if (styleModel.type !== annotation.type) {
        return;
      }

      const style: Record<string, any> = {};
      const propertyNames = styleModel.properties;

      styleModel.annotationPropertiesToRead.forEach((annotationPropertyName, i) => {
        const propertyName = propertyNames[i];

        if (annotationPropertyName === 'radius' && 'radius' in annotation) {
          style[propertyName] = annotation.radius > this.maxRadius ? this.maxRadius : annotation.radius;
        } else if (annotationPropertyName === 'strokeWidth' && 'strokeWidth' in annotation) {
          style[propertyName] =
            annotation.strokeWidth > this.maxStrokeWidth ? this.maxStrokeWidth : annotation.strokeWidth;
        } else {
          style[propertyName] = (annotation as any)[annotationPropertyName];
        }
      });

      // unlinked annotations are transparent
      style['opacity'] = this.annotationObjectInfo.isLinked(annotation) ? 1 : 0.4;

      this.updateVoteMap(voteMap, styleModel.type, style);
    });
  }

  /**
   * Adds the style to the vote map or updates existing vote map item. Vote map is changed via reference.
   * Checks if an item with the same type exists, if not, it creates one and adds the style with one vote.
   * Checks if the same style exists for an existing type item.
   * If it does, it increases its votes. If not, it adds it with one vote.
   * @param type annotation's type from which style is extracted
   * @param style style extracted from annotation
   */
  private updateVoteMap(
    voteMap: { type: string; styles: { style: string; votes: number }[] }[],
    type: string,
    style: Record<string, any>
  ) {
    let voteMapItem = voteMap.find((item) => item.type === type);
    const styleString = JSON.stringify(style);

    if (!voteMapItem) {
      voteMapItem = { type, styles: [{ style: styleString, votes: 1 }] };
      voteMap.push(voteMapItem);
      return;
    }

    const foundStyleItem = voteMapItem.styles.find((styleItem) => styleItem.style === styleString);

    if (!foundStyleItem) {
      voteMapItem.styles.push({ style: styleString, votes: 1 });
    } else {
      foundStyleItem.votes++;
    }
  }
}
