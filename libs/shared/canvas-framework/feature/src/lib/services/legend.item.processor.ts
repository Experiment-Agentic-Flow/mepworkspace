import { Injectable } from '@angular/core';
import { Annotation } from '@hcworkspace/shared/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { TranslocoService } from '@ngneat/transloco';
import { fabric } from 'fabric';
import sortBy from 'lodash/sortBy';
const { GROUP_TYPE } = AnnotationsConstants;
import { featureScopeName } from '../transloco.scope';

export interface LegendItem {
  estimator: string;
  quantity: number;
  type: {
    key: string;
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
    private translocoService: TranslocoService
  ) {}

  /**
   * Creates an array of legend items based on an array of grouped annotations.
   */
  generateLegendItems(annotations: Annotation[][]) {
    const legendItems: LegendItem[] = [];

    annotations.forEach((annotationGroup) => {
      if (annotationGroup.length > 0) {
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
  private buildLegendItem(annotations: Annotation[]) {
    const legendItem: LegendItem = {
      estimator: '',
      quantity: 0,
      type : {key:'', value:''},
      description: [''],
      showQuantity: annotations[0].groupType === GROUP_TYPE.connectedLine,
      svgShapes: [],
      style: this.readStyle(annotations),
    };

    let previousElevation = this.getFirstElevation(annotations);

    annotations.forEach((annotation) => {
      if (!this.trySetBasicProperties(annotation, legendItem)) {
        return;
      }

      this.setSvgAnnotation(annotation, legendItem);
      this.setDescription(annotation, legendItem);
      this.setQuantity(annotation, legendItem, previousElevation);

      if (annotation.ordinal > 1) {
        previousElevation = annotation.elevation;
      }
    });

    if (legendItem.quantity === 0) {
      return undefined;
    }

    legendItem.quantity = Math.round(legendItem.quantity * 100) / 100;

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
      case GROUP_TYPE.searchResults:
      case GROUP_TYPE.pointGroup: {
        legendItem.svgShapes.push(this.buildSvgShape(styleMap, this.annotationTypes.circle));
        break;
      }
      case GROUP_TYPE.connectedLine: {
        legendItem.svgShapes.push(this.buildSvgShape(styleMap, this.annotationTypes.line));
        legendItem.svgShapes.push(this.buildSvgShape(styleMap, this.annotationTypes.circle));
        break;
      }
      default:
        break;
    }
    return;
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
    // if (!styleByType) return result; // TODO: I don't think a unit test can cover this branch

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
   * Takes the annotation's description and attaches it to the legend item.
   */
  private setDescription(currentAnnotation: Annotation, legendItem: LegendItem) {
    if (!currentAnnotation.description) {
      return;
    }

    const description = currentAnnotation.description;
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
   * Calculates quantity for legend item based on annotation and previous elevation.
   */
  private setQuantity(annotation: Annotation, legendItem: LegendItem, previousElevation: number) {
    const isCircleInConnectedLine = annotation.type === 'circle' && annotation.groupType === GROUP_TYPE.connectedLine;
    if (!annotation.counted && !isCircleInConnectedLine) {
      // add uncounted circles in connected line to quantify adder/elevation
      return;
    }

    legendItem.quantity += this.getLengthOrCount(annotation);
    legendItem.quantity += this.getAdderOrElevation(annotation, previousElevation);
  }

  /**
   * Sets the legend item's view type and estimator's initials.
   * @returns true if properties were set, false otherwise.
   */
  private trySetBasicProperties(currentAnnotation: Annotation, legendItem: LegendItem) {
    if (!currentAnnotation.groupType) {
      return false;
    }

    if (!currentAnnotation.userName) {
      return false;
    }

    if (!legendItem.type.key) {     
      legendItem.type.key = this.convertToLegendType(currentAnnotation.groupType);
      switch (legendItem.type.key) {
        case GROUP_TYPE.pointGroup:
        case GROUP_TYPE.searchResults: {
          legendItem.type.value = this.translocoService.translate(`${featureScopeName}.legendItemCount`);
          break;
        }
        case GROUP_TYPE.connectedLine: {
          legendItem.type.value = this.translocoService.translate(`${featureScopeName}.legendItemLenght`);
          break;
        }
        default: {
          legendItem.type.value = legendItem.type.key;
          break;
        }
      }

    }

    if (!legendItem.estimator) {
      legendItem.estimator = this.extractInitials(currentAnnotation.userName);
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

  private convertToLegendType(type: string) {
    switch (type) {
      case GROUP_TYPE.connectedLine: {
        return GROUP_TYPE.connectedLine;
      }
      case GROUP_TYPE.pointGroup:
      case GROUP_TYPE.searchResults:
      default: {
        return GROUP_TYPE.pointGroup;
      }
    }
  }

  /**
   * Reads style from annotations' raw shapes and returns it.
   */
  private readStyle(annotations: Annotation[]) {
    const styleVoteMap = this.extractStyleVoteMap(annotations);
    const styleMap: { type: string; style: string }[] = [];

    styleVoteMap.forEach((voteMapItem) => {
      // if (!voteMapItem.styles || voteMapItem.styles.length <= 0) return; // TODO: I don't think a unit test can cover this branch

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
      annotationPropertiesToRead: ['baseStroke', 'strokeWidth', 'baseStrokeDashArray'] as (keyof Annotation)[],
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
      ] as (keyof Annotation)[],
    };
    const styleModels = [circleStyleModel, lineStyleModel];

    styleModels.forEach((styleModel) => {
      if (styleModel.type !== annotation.type) {
        return;
      }

      const style = {};
      const propertyNames = styleModel.properties;

      styleModel.annotationPropertiesToRead.forEach((annotationPropertyName, i) => {
        const propertyName = propertyNames[i];

        if (annotationPropertyName === 'radius') {
          annotation.radius = annotation.radius > this.maxRadius ? this.maxRadius : annotation.radius;
        }
        if (annotationPropertyName === 'strokeWidth') {
          annotation.strokeWidth =
            annotation.strokeWidth > this.maxStrokeWidth ? this.maxStrokeWidth : annotation.strokeWidth;
        }

        style[propertyName] = annotation[annotationPropertyName];
      });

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
  private updateVoteMap(voteMap: { type: string; styles: { style: string; votes: number }[] }[], type: string, style) {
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

  /**
   * Calculates total adder or total elevation of annotations.
   * @returns Height: total adder or total elevation
   */
  private getAdderOrElevation(annotation: Annotation, previousElevation: number) {
    if (annotation.type !== this.annotationTypes.circle && annotation.groupType !== GROUP_TYPE.connectedLine) {
      return 0;
    }

    return (annotation.adder || 0) + (this.calculateElevation(annotation.elevation, previousElevation) || 0);
  }

  /**
   * Calculates elevation based on previous elevation
   */
  private calculateElevation(elevation: number, previousElevation: number) {
    const calculatedElevation = Math.abs(elevation - previousElevation);
    return calculatedElevation || 0;
  }

  /**
   * Adds currentAnnotation's quantities to legend item (count/length)
   */
  private getLengthOrCount(annotation: Annotation) {
    switch (annotation.type) {
      case this.annotationTypes.line: {
        if (annotation.groupType === GROUP_TYPE.connectedLine) {
          const scaledX = annotation.scaleX || 1;
          const scaledY = annotation.scaleY || 1;
          return annotation.length * scaledX * scaledY || 0;
        }
        break;
      }
      case this.annotationTypes.circle: {
        if (annotation.groupType === GROUP_TYPE.pointGroup || annotation.groupType === GROUP_TYPE.searchResults) {
          return 1;
        }
        break;
      }
    }
    return 0;
  }

  private getFirstElevation(annotations: Annotation[]) {
    let elevation = 0;

    const circle = annotations.find((obj) => {
      return obj.type === this.annotationTypes.circle && obj.groupType === GROUP_TYPE.connectedLine && obj.ordinal <= 1;
    });

    if (circle && circle.elevation) {
      elevation = circle.elevation;
    }
    return elevation;
  }
}
