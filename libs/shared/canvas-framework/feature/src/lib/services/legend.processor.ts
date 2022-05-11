import { Injectable } from '@angular/core';
import { Annotation } from '@hcworkspace/shared/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { ActiveCanvasService, CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { TranslocoService } from '@ngneat/transloco';
import { fabric } from 'fabric';
import isArray from 'lodash/isArray';
import orderBy from 'lodash/orderBy';
import { featureScopeName } from '../transloco.scope';
import { LegendAnnotationProcessor } from './legend.annotation.processor';
import { LegendItem, LegendItemProcessor } from './legend.item.processor';
const { GROUP_TYPE } = AnnotationsConstants;

export enum LEGEND_CONSTANTS {
  STYLE = 'styleItem',
  QUANTITY = 'quantityItem',
  DESCRIPTION = 'descriptionItem',
  TYPE = 'typeItem',
  ESTIMATOR = 'estimatorItem',
  SORT_QUANTITY = 'sortLegendQuantity',
  SORT_DESCRIPTION = 'sortLegendDescription',
  SORT_TYPE = 'sortLegendType',
  SORT_ESTIMATOR = 'sortLegendEstimator',
  ID = 'legendId',
  GROUP_ID = 'legendGroupId',
}

export enum SORT_DIRECTION {
  Ascending = 'Ascending',
  Descending = 'Descending',
}

@Injectable({
  providedIn: 'root',
})
export class LegendProcessor {
  private options = {
    defaultColumnWidth: 125,
    legendActive: false,
    defaultLegendPosition: { top: 370, left: 800, angle: 0, scaleX: 1, scaleY: 1 },
    legendPosition: undefined,
    legendItems: [],
    sortItem: undefined,
    drawingId: '',
    quantityAbbreviation: '',
  };

  constructor(
    private activeCanvasService: ActiveCanvasService,
    private canvasManager: CanvasManager,
    private legendAnnotationProcessor: LegendAnnotationProcessor,
    private legendItemProcessor: LegendItemProcessor,
    private translocoService: TranslocoService
  ) {}

  /**
   * Displays legend on canvas.
   */
  private async displayLegend(activeDrawing: Drawing, annotations: Annotation[]) {
    if (!activeDrawing?.id) {
      return;
    }

    this.readLegendOptions(activeDrawing);

    await this.generateLegend(activeDrawing, annotations, true);
  }

  // /**
  //  * Generates a legend SVG for the specified drawing.
  //  * @returns The legend SVG.
  //  */
  // generateLegendForDrawing(drawing: Drawing, annotations: Annotation[]) {
  //   const isActive = this.isLegendActive(drawing);
  //   if (!isActive) {
  //     return Promise.resolve();
  //   }

  //   if (!drawing.id) {
  //     return Promise.resolve();
  //   }

  //   if (!annotations || annotations.length <= 0) {
  //     return Promise.resolve();
  //   }

  //   this.readLegendOptions(drawing);
  //   this.options.drawingId = drawing.id;
  //   return this.generateLegendFromAnnotations(annotations, false, drawing);
  // }

  /**
   * Generates legend and appends it to canvas if it's the case.
   * @param useCanvasManager if true, appends legend to active canvas
   */
  private async generateLegend(activeDrawing: Drawing, annotations: Annotation[], useCanvasManager: boolean) {
    if (useCanvasManager && !this.isInitializedCanvasManager()) {
      console.error('Canvas manager is not initialized, cannot generate legend');
      return;
    }

    if (!annotations || annotations.length <= 0) {
      return;
    }

    await this.generateLegendFromAnnotations(activeDrawing, annotations, useCanvasManager);
  }

  /**
   * Generates canvas legend from provided annotations
   */
  private async generateLegendFromAnnotations(
    activeDrawing: Drawing,
    annotations: Annotation[],
    useCanvasManager: boolean
  ) {
    const groups = this.legendAnnotationProcessor.groupAnnotations(annotations);
    let items = this.legendItemProcessor.generateLegendItems(groups);

    // if (!this.options.sortItem) {
    // if (activeDrawing && activeDrawing.legend && activeDrawing.legend.sortItem) {
    //   this.options.sortItem = activeDrawing.legend.sortItem;
    // } else {
    this.options.sortItem = this.getDefaultSortingItem();
    // }
    // }

    items = this.sortItems(items, this.options.sortItem);
    const legendSvg = this.buildSvgLegend(items);

    this.options.drawingId = activeDrawing.id;
    // this.updateDrawingLegendOptions(
    //   {
    //     position: this.options.legendPosition,
    //     sortItem: this.options.sortItem,
    //   },
    //   activeDrawing
    // );

    await this.svgLegendToCanvasLegend(legendSvg, useCanvasManager);
  }

  /**
   * Loads the legend svg at the mentioned position on canvas if requested.
   * @returns The generated legend as a canvas element.
   */
  private svgLegendToCanvasLegend(legendSvg: string, useCanvasManager: boolean) {
    //replace dedicated characters for when converting svg to fabric elements
    legendSvg = legendSvg.replace(/&/g, '&amp;');

    return new Promise<fabric.Object & Annotation>((resolve) => {
      fabric.loadSVGFromString(legendSvg, (results, renderOptions) => {
        this.shiftColumnsByMaxDescription(results);
        const obj = fabric.util.groupSVGElements(results, renderOptions) as fabric.Group & Annotation;

        this.setLegendProperties(obj, useCanvasManager);
        // if (useCanvasManager) {
        this.removeCanvasLegend();
        const canvas = this.canvasManager.getActiveCanvas();
        canvas.add(obj);
        canvas.requestRenderAll();
        // }

        resolve(obj);
      });
    });
  }

  /**
   * Shift columns after description to the right.
   * This is necessary because svg's don't have word wrap.
   * Method relies on canvas generated width from svg elements.
   */
  private shiftColumnsByMaxDescription(legendItemObjects: fabric.Object[]) {
    // if (!legendItemObjects) {
    //   return;
    // }

    const { descriptionItems, itemsToBePushed } = this.populateDescriptionItemsAndItemsToBePushed(legendItemObjects);

    const MIN_WIDTH = 35;
    let maxDescriptionWidth = MIN_WIDTH;

    descriptionItems.forEach((textItem) => {
      if (textItem.width > maxDescriptionWidth) {
        maxDescriptionWidth = textItem.width;
      }
    });

    //fabric adds too much width after generating canvas items from svg
    //trim the generated max text width here, value was empirically chosen
    if (maxDescriptionWidth !== MIN_WIDTH) {
      maxDescriptionWidth -= 70;
    }

    itemsToBePushed.forEach((itemToBePushed) => {
      itemToBePushed.left += maxDescriptionWidth;
    });
  }

  /**
   * Searches legend items for description cells and cells that follow it.
   */
  private populateDescriptionItemsAndItemsToBePushed(legendItemObjects: fabric.Object[]) {
    const itemsToBePushed: fabric.Object[] = [];

    const { descriptionItems, descriptionColumn } = this.readDescriptionItemsAndColumn(legendItemObjects);

    legendItemObjects.forEach((legendItem) => {
      const chunks = this.splitId(legendItem['id']);
      if (!chunks) {
        return;
      }

      const columnNumber = parseInt(chunks[1], 10);
      if (columnNumber > descriptionColumn && itemsToBePushed.indexOf(legendItem) < 0) {
        itemsToBePushed.push(legendItem);
      }
    });

    return { descriptionItems, itemsToBePushed };
  }

  /**
   * Reads first description items and the general column number of descriptions.
   */
  private readDescriptionItemsAndColumn(legendItems: fabric.Object[]) {
    const descriptionItems: fabric.Object[] = [];

    let descriptionColumn: number;

    legendItems.forEach((legendItem) => {
      const itemId: string = legendItem['id'];
      if (!itemId || itemId.length <= 0) {
        return;
      }

      if (itemId.includes(LEGEND_CONSTANTS.DESCRIPTION)) {
        const chunks = this.splitId(itemId);
        if (!chunks) {
          return;
        }
        descriptionItems.push(legendItem);

        const columnNumber = chunks[1];
        descriptionColumn = parseInt(columnNumber, 10);
      }
    });

    return { descriptionItems, descriptionColumn };
  }

  /**
   * Splits the id by the '_' separator.
   * If the id is invalid, an undefined value is returned.
   */
  private splitId(id: string) {
    if (!id) {
      return undefined;
    }

    const chunks = id.split('_');
    if (chunks.length !== 2) {
      return undefined;
    }

    return chunks;
  }

  /**
   * Creates the legend svg and returns it.
   */
  private buildSvgLegend(items: LegendItem[]) {
    if (!items || items.length <= 0) {
      return '';
    }

    let dataLegend = '';
    const INITIAL_OFFSET_Y = 35;
    let offsetY = INITIAL_OFFSET_Y;

    // build data legend via legend items
    items.forEach((legendItem) => {
      dataLegend += `<g x="0" y="${offsetY}" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'>`;

      /**
       * Builds an SVG cell item. Increases initialY variable with description height by closure reference!
       * @param type Type of the currently built item.
       * @param order Order of the currently built item.
       */
      const buildCellItem = (type: string, order: number) => {
        let content = '';

        const getStyleSVG = () => {
          let styleSVG = '';
          if (Array.isArray(legendItem.svgShapes)) {
            // concatenate svg shapes with applied offset
            legendItem.svgShapes.forEach((svgShape) => {
              styleSVG += this.offsetSVGShape(svgShape.svg, svgShape.svgType, offsetY);
            });
          }
          return styleSVG;
        };

        /**
         * Fits description chunks in an svg text group.
         * @param descriptionLines the item's description
         * @returns the image containing the svg's foreign object
         */
        const buildDescriptionSvg = (descriptionLines: string[], currentHeight: number, order: number) => {
          const textHeight = 40;

          if (!descriptionLines || descriptionLines.length <= 0) {
            return { descriptionSvg: '', height: textHeight };
          }

          const startingPoint = this.options.defaultColumnWidth * (order - 1);
          let descriptionSvg = '<g x="' + startingPoint + '" dy="1.5em">';
          let chunkY = currentHeight;

          //compose large description from Chunks
          for (let i = 0; i < descriptionLines.length; i++) {
            descriptionLines[i] = descriptionLines[i].replace(/</g, '&lt;').replace(/>/g, '&gt;');
            descriptionSvg += `<text id="${
              LEGEND_CONSTANTS.DESCRIPTION + '_' + order
            }" x="${startingPoint}" y="${chunkY}" text-anchor="start">${descriptionLines[i]}</text>`;

            chunkY += textHeight;
          }

          descriptionSvg += '</g>';

          return { descriptionSvg, height: chunkY - currentHeight };
        };

        switch (type) {
          case LEGEND_CONSTANTS.STYLE: {
            content = `<g id="${LEGEND_CONSTANTS.STYLE}" x="${
              this.options.defaultColumnWidth * (order - 1)
            }" >${getStyleSVG()}</g>`;
            break;
          }
          case LEGEND_CONSTANTS.QUANTITY: {
            let quantityText = `${legendItem.quantity}`;
            if (legendItem.type !== GROUP_TYPE.pointGroup) {
              quantityText += this.options.quantityAbbreviation;
            }
            content = `<text id="${LEGEND_CONSTANTS.QUANTITY + '_' + order}" x="${
              this.options.defaultColumnWidth * (order - 1)
            }" dy='1.5em'>${quantityText}</text>`;
            break;
          }
          case LEGEND_CONSTANTS.DESCRIPTION: {
            const descriptionData = buildDescriptionSvg(legendItem.description, offsetY, order);
            offsetY += descriptionData.height;
            content = descriptionData.descriptionSvg;
            break;
          }
          case LEGEND_CONSTANTS.TYPE: {
            let legendItemType;
            switch (legendItem.type) {
              case GROUP_TYPE.pointGroup:
              case GROUP_TYPE.searchResults: {
                legendItemType = this.translocoService.translate(`${featureScopeName}.legendItemCount`);
                break;
              }
              case GROUP_TYPE.connectedLine: {
                legendItemType = this.translocoService.translate(`${featureScopeName}.legendItemLenght`);
                break;
              }
              default: {
                legendItemType = legendItem.type;
                break;
              }
            }
            content = `<text id="${LEGEND_CONSTANTS.TYPE + '_' + order}" x="${
              this.options.defaultColumnWidth * (order - 1)
            }" dy='1.5em'>${legendItemType}</text>`;
            break;
          }
          case LEGEND_CONSTANTS.ESTIMATOR: {
            content = `<text id="${LEGEND_CONSTANTS.ESTIMATOR + '_' + order}" x="${
              this.options.defaultColumnWidth * (order - 1)
            }" dy='1.5em'>${legendItem.estimator}</text>`;
            break;
          }
        }

        return { content, order };
      };

      let cellItems = [
        buildCellItem(LEGEND_CONSTANTS.STYLE, 1),
        buildCellItem(LEGEND_CONSTANTS.QUANTITY, 2),
        buildCellItem(LEGEND_CONSTANTS.DESCRIPTION, 3),
        buildCellItem(LEGEND_CONSTANTS.TYPE, 4),
        buildCellItem(LEGEND_CONSTANTS.ESTIMATOR, 5),
      ];

      cellItems = orderBy(cellItems, ['order'], ['asc']);
      cellItems.forEach((cellItem) => {
        dataLegend += cellItem.content;
      });

      //close initial group for this legend item row
      dataLegend += '</g>';
    });

    /**
     * Builds the legend's header region along with its items
     * @returns legendHeaders
     */
    const buildLegendHeader = () => {
      const headerItems = [
        { id: '', text: this.translocoService.translate(`${featureScopeName}.legendHeader.style`) },
        {
          id: LEGEND_CONSTANTS.SORT_QUANTITY,
          text: this.translocoService.translate(`${featureScopeName}.legendHeader.quantity`),
        },
        {
          id: LEGEND_CONSTANTS.SORT_DESCRIPTION,
          text: this.translocoService.translate(`${featureScopeName}.legendHeader.description`),
        },
        {
          id: LEGEND_CONSTANTS.SORT_TYPE,
          text: this.translocoService.translate(`${featureScopeName}.legendHeader.type`),
        },
        {
          id: LEGEND_CONSTANTS.SORT_ESTIMATOR,
          text: this.translocoService.translate(`${featureScopeName}.legendHeader.estimator`),
        },
      ];

      let legendHeaders = `<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' preserveAspectRatio='xMinYMin'><title>Legend</title><g x='0' font-family='Helvetica, Arial, sans-serif' font-size='18px' font-weight='bold' text-anchor='start'>`;

      for (let k = 0; k < headerItems.length; k++) {
        const headerItem = headerItems[k];
        const columnOrder = k + 1;
        const idField = ` id='${headerItem.id}_${columnOrder}' `;
        legendHeaders += `<text ${idField} x='${this.options.defaultColumnWidth * k}' dy='1em'>${
          headerItem.text
        }</text>`;
      }

      legendHeaders += `</g>`;
      return legendHeaders;
    };

    // docs on svg position attributes https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/x
    let finalLegend = buildLegendHeader() + dataLegend;

    finalLegend += `<rect x='0' width='700' fill-opacity='0'  height='20' y='${offsetY}'></rect></svg>`;

    return finalLegend;
  }

  /**
   * Removes any existing legend items from current canvas,
   */
  private removeCanvasLegend() {
    if (!this.isInitializedCanvasManager()) {
      return;
    }

    const canvas = this.canvasManager.getActiveCanvas();
    const legends = canvas.getObjects().filter((x: any) => x.groupType === GROUP_TYPE.legend);
    legends.forEach((legend) => {
      canvas.remove(legend);
      canvas.requestRenderAll();
    });
  }

  /**
   * Sets the legend as active or inactive.
   * @param enable Should enable or disable the legend
   */
  async toggleLegend(enable: boolean, activeDrawing: Drawing, annotations: Annotation[]) {
    if (enable) {
      await this.displayLegend(activeDrawing, annotations);
    } else {
      this.removeCanvasLegend();
    }

    // this.updateDrawingLegendOptions({ active: enable }, activeDrawing);
  }

  // /**
  //  * Refreshes legend drawn on canvas.
  //  */
  // refreshLegend(activeDrawing: Drawing, annotations: Annotation[]) {
  //   this.readLegendOptions(activeDrawing);

  //   const isActive = this.isLegendActive(activeDrawing);
  //   this.toggleLegend(isActive, activeDrawing, annotations);
  // }

  /**
   * Returns offset style svg for the given shape svg.
   * @returns offset svg
   */
  private offsetSVGShape(svgShape: string, type: 'line' | 'circle', offsetY: number) {
    const svgXml = new DOMParser().parseFromString(svgShape, 'text/xml');
    if (!svgXml.children.length) {
      return;
    }

    const shapeElement = svgXml.children[0];

    let translationX = 0;
    let translationY = offsetY;

    // offset values deduced from trial and error
    if (type === 'line') {
      translationX += 52.5;
      translationY += 20;
    } else {
      translationX += 15;
      translationY += 20;
    }

    shapeElement.setAttribute('transform', `translate(${translationX}, ${translationY})`);
    return new XMLSerializer().serializeToString(shapeElement);
  }

  /**
   * Sets legend position and canvas relative properties.
   */
  private setLegendProperties(legendObj: fabric.Group & Annotation, useCanvasManager: boolean) {
    // if (useCanvasManager) {
    legendObj.id = LEGEND_CONSTANTS.ID;
    legendObj.groupId = LEGEND_CONSTANTS.GROUP_ID;
    // legendObj.userId = annotationManager.activeUser.id;
    // legendObj.userName = annotationManager.activeUser.name;
    // legendObj.industry = annotationManager.industry;
    // legendObj.jobId = annotationManager.jobId;
    // }

    legendObj.subTargetCheck = true;
    legendObj.groupType = GROUP_TYPE.legend;
    legendObj.selectable = true;
    legendObj.hidden = false;
    legendObj.counted = true;

    // if (!this.options.legendPosition) {
    this.options.legendPosition = this.options.defaultLegendPosition;
    // }

    legendObj
      .set({
        left: this.options.legendPosition.left,
        top: this.options.legendPosition.top,
        angle: this.options.legendPosition.angle,
        scaleX: this.options.legendPosition.scaleX,
        scaleY: this.options.legendPosition.scaleY,
        lockUniScaling: true,
        lockScalingFlip: true,
      })
      .setCoords();
  }

  // savePosition(legend, drawing: Drawing) {
  //   if (!legend) return;

  //   this.options.legendPosition = {
  //     top: legend.top,
  //     left: legend.left,
  //     angle: legend.angle,
  //     scaleX: legend.scaleX,
  //     scaleY: legend.scaleY,
  //   };

  //   this.updateDrawingLegendOptions({ position: this.options.legendPosition }, drawing);
  // }

  // /**
  //  * Sorts legend on canvas and saves sorting on drawing.
  //  */
  // private sortLegend(items, sortItem, drawing: Drawing) {
  //   const sortedItems = this.sortItems(items, sortItem);
  //   const legendSvg = this.buildSvgLegend(sortedItems);

  //   this.svgLegendToCanvasLegend(legendSvg, true);
  //   this.updateDrawingLegendOptions({ sortItem }, drawing);

  //   return;
  // }

  /**
   * Returns an ascending sort by quantity
   */
  private getDefaultSortingItem() {
    return this.getSortingItem('quantity');
  }

  /**
   * Produces the sort item that should be applied when sorting.
   * @param property property used when sorting legend rows.
   * @param storedOrderItem a stored order item from a previous sort, contains property: string and direction: string
   */
  private getSortingItem(property: string, storedOrderItem?: { property: string; direction: SORT_DIRECTION }) {
    const direction = SORT_DIRECTION.Ascending;
    const orderItem = { property, direction: direction as SORT_DIRECTION };

    // if (property && storedOrderItem && storedOrderItem.property === property) {
    //   // if we're already ordering by this property, reverse the sorting direction
    //   direction =
    //     storedOrderItem.direction === SORT_DIRECTION.Ascending ? SORT_DIRECTION.Descending : SORT_DIRECTION.Ascending;
    //   storedOrderItem.direction = direction;
    //   orderItem = storedOrderItem;
    // }

    this.options.sortItem = orderItem;
    return orderItem;
  }

  // private sortLegendBy(sortItem: { property: string; direction: SORT_DIRECTION }, annotations: Annotation[], drawing: Drawing) {
  //   // legendAnnotationProcessor.getAnnotations(this.options.drawingId).then(
  //   //   function (annotations) {
  //   let groups = legendAnnotationProcessor.groupAnnotations(annotations);
  //   let items = legendItemProcessor.generateLegendItems(groups);

  //   if (!this.checkAnnotationManager()) {
  //     return;
  //   }

  //   this.sortLegend(items, sortItem, drawing);
  //   //   },
  //   //   function (error) {
  //   //     console.error("Couldn't sort legend");
  //   //     return exception.catcher(error);
  //   //   }
  //   // );
  // }

  private isInitializedCanvasManager() {
    return this.activeCanvasService.isInitializedCanvasManager;
  }

  // private updateDrawingLegendOptions(legendOptions, drawing: Drawing) {
  //   if (!legendOptions) {
  //     return Promise.reject();
  //   }

  //   if (!drawing) {
  //     return;
  //   }

  //   return this.updateLegendInDrawing(drawing, legendOptions);
  // }

  // private updateLegendInDrawing(drawing, legendOptions) {
  //   const updatedLegend = $.extend({}, drawing.legend, legendOptions);

  //   if (JSON.stringify(drawing.legend) === JSON.stringify(updatedLegend)) {
  //     // no update required
  //     return Promise.resolve();
  //   }

  //   // return drawingProcessor.updateLegend(drawing.id, updatedLegend);
  // }

  // isLegendActive(drawing: Drawing) {
  //   if (!this.isLegendFeatureEnabled()) {
  //     return false;
  //   }

  //   return Boolean(drawing /*&& drawing.legend && drawing.legend.active*/);
  // }

  /**
   * Sorts legend items based on sort item and items' properties.
   */
  private sortItems(items: LegendItem[], sortItem: { property: string; direction: SORT_DIRECTION }) {
    const isAscending = sortItem.direction === SORT_DIRECTION.Ascending;

    items.sort((a, b) => {
      let propA = a[sortItem.property];
      if (isArray(propA)) {
        propA = propA[0];
      }

      let propB = b[sortItem.property];
      if (isArray(propB)) {
        propB = propB[0];
      }

      const type = typeof propA;
      switch (type) {
        case 'string': {
          if (!propA) {
            return isAscending ? -1 : 1;
          }
          if (!propB) {
            return isAscending ? 1 : -1;
          }

          return isAscending ? propA.localeCompare(propB) : -propA.localeCompare(propB);
        }
        case 'number':
        default: {
          return isAscending ? propA - propB : propB - propA;
        }
      }
    });

    return items;
  }

  /**
   * Updates the options variable with annotationManager or annotationManager properties.
   */
  private readLegendOptions(drawing: Drawing) {
    this.options.drawingId = drawing.id;

    // if (drawing.legend) {
    //   this.options.legendPosition = drawing.legend.position;
    //   this.options.sortItem = drawing.legend.sortItem;
    // }

    if (drawing.scale && drawing.scale.drawingUoM) {
      this.options.quantityAbbreviation = drawing.scale.drawingUoM.abbreviation;

      if (this.options.quantityAbbreviation === 'cm') {
        this.options.quantityAbbreviation = 'm';
      }
    }
  }

  // private isLegendFeatureEnabled() {
  //   let result = false;
  //   this.stateService.enableLegend$.pipe(take(1)).subscribe((enabled) => {
  //     result = enabled;
  //   });
  //   return result;
  // }
}
