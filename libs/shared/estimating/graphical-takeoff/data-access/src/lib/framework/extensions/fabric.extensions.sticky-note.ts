import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { ITextboxOptions } from 'fabric/fabric-impl';

export class FabricExtensionsStickyNote {
  static initialize() {
    if (fabric.StickyNote) {
      return;
    }

    const extension: Partial<fabric.StickyNote> = {
      type: AnnotationType.note,

      groupType: AnnotationGroupType.note,

      initialize(options: ITextboxOptions = {}) {
        options.text ||= '';

        options.textBackgroundColor = options.backgroundColor;

        //text box uses fill for the text color we use stroke in the color picker ui
        options.fill = options.stroke;

        options.padding = 5;
        options.cursorColor = 'black';

        return this.callSuper('initialize', options.text, options);
      },

      toObject(this: fabric.StickyNote) {
        return fabric.util.object.extend(this.callSuper('toObject'), undefined);
      },

      _render(this: fabric.StickyNote, ctx: CanvasRenderingContext2D) {
        this.textBackgroundColor = this.backgroundColor;

        this.fill = this.stroke;
        this.padding = 5;
        this.callSuper('_render', ctx);
      },

      resizeToTextWidth(this: fabric.StickyNote) {
        const width = Math.ceil(this.calcTextWidth());
        if (width !== this.width && width > 0) {
          this.set({ width });
        }
      },
    };

    fabric.StickyNote = fabric.util.createClass(fabric.Textbox, extension);

    fabric.StickyNote.fromObject = function (object, callback?, forceAsync?) {
      return fabric.Object._fromObject('StickyNote', object, callback, forceAsync) as fabric.Textbox;
    };
  }
}
