import { Injectable } from '@angular/core';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { fabric } from 'fabric';
import { LinkedView } from 'fabric/fabric-impl';
import { SvgRenderer } from '../renderers/svg-renderer';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsLinkedView {
  constructor(private svgRenderer: SvgRenderer) {}

  initialize() {
    const LINKED_VIEW_SVG = '/assets/estimation/images/play2.svg';
    const FILL_COLOR = '#009ad9';

    const svgRenderer = this.svgRenderer;

    const extension: Partial<LinkedView> = {
      type: AnnotationType.linkedView,
      groupType: AnnotationGroupType.linkedView,

      _render(this: LinkedView, ctx: CanvasRenderingContext2D) {
        try {
          svgRenderer.setCanvasContext(ctx);
          svgRenderer.renderFromCacheByUrl(`${LINKED_VIEW_SVG}`, this.radius * 2, FILL_COLOR, FILL_COLOR, () =>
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
