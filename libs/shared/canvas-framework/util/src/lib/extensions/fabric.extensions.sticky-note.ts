import { fabric } from 'fabric';
import { ITextboxOptions, StickyNote } from 'fabric/fabric-impl';

export class FabricExtensionsStickyNote {
  static initialize() {
    if (fabric.StickyNote) {
      return;
    }

    const extension: Partial<StickyNote> = {
      type: 'stickyNote',

      groupType: 'stickyNote',

      initialize(options: ITextboxOptions = {}) {
        options.text ||= '';

        options.textBackgroundColor = options.backgroundColor;

        //text box uses fill for the text color we use stroke in the color picker ui
        options.fill = options.stroke;

        options.padding = 5;
        options.cursorColor = 'black';

        return this.callSuper('initialize', options.text, options);
      },

      toObject(this: StickyNote) {
        return fabric.util.object.extend(this.callSuper('toObject'), undefined);
      },

      _render(this: StickyNote, ctx: CanvasRenderingContext2D) {
        this.textBackgroundColor = this.backgroundColor;

        this.fill = this.stroke;
        this.padding = 5;
        this.callSuper('_render', ctx);
      },
    };

    fabric.StickyNote = fabric.util.createClass(fabric.Textbox, extension);

    fabric.StickyNote.fromObject = function (object, callback?, forceAsync?) {
      return fabric.Object._fromObject('StickyNote', object, callback, forceAsync) as fabric.StickyNote;
    };
  }
}

declare global {
  namespace fabric {
    class StickyNote extends fabric.Textbox {
      readonly type: 'stickyNote';
      readonly groupType: 'stickyNote';
      constructor(options?: ITextboxOptions);
      initialize(this: StickyNote, options?: ITextboxOptions);
    }
  }
}
