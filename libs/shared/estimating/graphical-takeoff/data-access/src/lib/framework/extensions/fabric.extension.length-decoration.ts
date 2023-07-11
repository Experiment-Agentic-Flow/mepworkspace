import { Injectable } from '@angular/core';
import { DecorationSpecialTypes } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { LengthDecoration, TextOptions } from 'fabric/fabric-impl';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsLengthDecoration {
  initializeExtension() {
    if (fabric.LengthDecoration) {
      return;
    }

    const defaultFontSize = 16;

    const extension = {
      type: DecorationSpecialTypes.lengthDecoration,
      specialType: DecorationSpecialTypes.lengthDecoration,

      initialize(this: LengthDecoration, text: string, options: TextOptions) {
        options ||= {};
        options.text = text || '';
        options.fontSize = options.fontSize || defaultFontSize;

        this.callSuper('initialize', options.text, options);

        this.specialType = DecorationSpecialTypes.lengthDecoration;
      },

      toObject() {
        return fabric.util.object.extend(this.callSuper('toObject'), {
          specialType: DecorationSpecialTypes.lengthDecoration,
        });
      },

      render(ctx) {
        try {
          const zoomValue = this.canvas.getCanvasPanZoom().zoomValue;
          const fontSize = this.calculateFontSizeBasedOnCanvasZoom(zoomValue, defaultFontSize);

          if (this.fontSize !== fontSize) {
            this.set('fontSize', fontSize);
          }
        } catch (err) {
          this.set('fontSize', defaultFontSize);
        }
        return this.callSuper('render', ctx);
      },

      calculateFontSizeBasedOnCanvasZoom(zoom: number, maxFontSize: number): number {
        let fontSize = maxFontSize / zoom;

        if (fontSize > maxFontSize) {
          return maxFontSize;
        }

        if (fontSize < 1) {
          return 1;
        }

        return fontSize;
      },
    };

    fabric.LengthDecoration = fabric.util.createClass(fabric.Text, extension);

    fabric.LengthDecoration.fromObject = function (object, callback?) {
      return fabric.Object._fromObject('LengthDecoration', object, callback) as fabric.LengthDecoration;
    };
  }
}

declare global {
  namespace fabric {
    class LengthDecoration extends fabric.Text {
      specialType: DecorationSpecialTypes.lengthDecoration;
      calculateFontSizeBasedOnCanvasZoom(zoom: number, maxFontSize: number): number;
      constructor(text: string, options?: TextOptions);
    }
  }
}
