import { Injectable } from '@angular/core';
import { fabric } from 'fabric';
import { ITextboxOptions, LinkedView, StickyNote } from 'fabric/fabric-impl';
import { SvgRenderer } from '../renderers/svg-renderer';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsLinkedView {
  constructor(private svgRenderer: SvgRenderer) {}

  initialize() {
    if (fabric.StickyNote) {
      return;
    }

    const LINKED_VIEW_SVG = 'play2.svg';
    const ASSET_PATH = '/assets/estimation/images';

    const svgRenderer = this.svgRenderer;

    const extension: Partial<LinkedView> = {
      type: 'linkedView',

      groupType: 'linkedView',

      _render(this: LinkedView, ctx: CanvasRenderingContext2D) {
        // const renderCanvas = {
        //   ctx,
        //   options: {
        //     renderFill: () => this._renderFill(ctx),
        //     renderStroke: () => this._renderStroke(ctx)
        //   }
        // };
        // const renderStyle = {
        //   circleStyle: this.circleStyle,
        //   symbolPointId: this.symbolPointId,
        //   size: this.radius * 2,
        //   fill: this.fill,
        //   stroke: {width: this.strokeWidth, color: this.stroke},
        //   cacheMissCallback: () => this._requestRerender(),
        // };
        try {
          svgRenderer.setCanvasContext(ctx);
          svgRenderer.renderFromCacheByUrl(`${ASSET_PATH}/${LINKED_VIEW_SVG}`, 25, '#009ad9', '#009ad9', () =>
            this._requestRerender()
          );
        } catch (e) {
          console.warn('linked view _render error', e);
        }
      },
    };

    fabric.LinkedView = fabric.util.createClass(fabric.Circle, extension);

    fabric.LinkedView.fromObject = function (object, callback?, forceAsync?) {
      return fabric.Object._fromObject('LinkedView', object, callback, forceAsync) as fabric.Circle;
    };
  }
}

declare global {
  namespace fabric {
    class LinkedView extends fabric.Circle {
      readonly type: 'linkedView';
      readonly groupType: 'linkedView';
    }
  }
}
