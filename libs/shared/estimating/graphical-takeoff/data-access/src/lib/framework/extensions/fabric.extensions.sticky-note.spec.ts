import { FabricExtensionsStickyNote } from './fabric.extensions.sticky-note';
import { fabric } from 'fabric';

describe('FabricExtensionsStickyNote', () => {
  beforeEach(() => {
    FabricExtensionsStickyNote.initialize();
  });

  describe('initialize()', function () {
    [null, undefined, '', 'Hello World!'].forEach((text) =>
      it(`should initialize if text is ${JSON.stringify(text)}`, (done) => {
        const obj = {
          type: 'stickyNote',
          text,
        };

        const klass = fabric.util.getKlass(obj.type, undefined);
        klass.fromObject(obj, function (enlivened, error) {
          expect(error).not.toBeDefined();
          expect(enlivened).toBeDefined();
          done();
        });
      })
    );

    it('should set padding', () => {
      const stickyNote = new fabric.StickyNote();
      expect(stickyNote.padding).toBe(5);
    });

    it('should set fill from stroke', () => {
      const stickyNote = new fabric.StickyNote({ stroke: 'pink' });
      expect(stickyNote.fill).toBe('pink');
    });

    it('should set textBackgroundColor from backgroundColor', () => {
      const stickyNote = new fabric.StickyNote({ backgroundColor: 'yellow' });
      expect(stickyNote.textBackgroundColor).toBe('yellow');
    });

    it('should set cursorColor', () => {
      const stickyNote = new fabric.StickyNote();
      expect(stickyNote.cursorColor).toBe('black');
    });
  });

  describe('resizeToTextWidth()', () => {
    it('should set stickyNote width to the width of the text', () => {
      const stickyNote = new fabric.StickyNote({ text: 'Hello World!' });
      jest.spyOn(stickyNote, 'calcTextWidth').mockReturnValue(113);

      stickyNote.resizeToTextWidth();

      expect(stickyNote.width).toBe(113);
    });

    it('should not modify stickyNote width when there is no text', () => {
      const stickyNote = new fabric.StickyNote({ text: 'Hello World!' });
      jest.spyOn(stickyNote, 'calcTextWidth').mockReturnValue(113);
      
      stickyNote.resizeToTextWidth();

      stickyNote.text = '';
      stickyNote.resizeToTextWidth();

      expect(stickyNote.width).toBe(113);
    });
  });
});
