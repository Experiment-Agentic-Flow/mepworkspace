import ActiveCanvas from '../+state/active-canvas';
import Config from '../config/config';
import Decoration from './decoration';
import Selector from './selector';
import Utilities from './utilities';

describe('Utilities', () => {
  beforeEach(() => {
    spyOn(Decoration, 'attach').and.callFake((obj, decoration) => {
      obj.decorations = [decoration];
      obj.updateDecorations = jasmine.createSpy('object.updateDecorations');
      obj.showDecorations = jasmine.createSpy('object.showDecorations');
      obj.removeDecorations = jasmine.createSpy('object.removeDecorations');
    });
  });

  describe('getDetailScale', () => {
    it('should return falsy detailScaleMultiplier if not in a workspace', () => {
      // see MANTA-2858, HON-8654
      ActiveCanvas.canvas = <any>{ getObjects: jasmine.createSpy().and.returnValue([]) };
      const detailScale = Utilities.getDetailScale({});
      expect(detailScale.detailScaleMultiplier).toBeFalsy();
    });
  });

  describe('remove()', function () {
    let objToRemove;
    beforeEach(function () {
      objToRemove = {
        canvas: { remove: jasmine.createSpy('obj canvas remove') },
      };
    });

    it('should return falsy if no canvas to remove from', function () {
      delete objToRemove.canvas;
      const result = Utilities.remove(objToRemove);
      expect(result).toBeFalsy();
    });

    it(`remove from object's canvas`, function () {
      const result = Utilities.remove(objToRemove);

      expect(objToRemove.canvas.remove).toHaveBeenCalledWith(objToRemove);
      expect(result).toBe(objToRemove.canvas);
    });

    it(`remove from given canvas`, function () {
      const givenCanvas: any = { remove: jasmine.createSpy('given canvas remove') };

      const result = Utilities.remove(objToRemove, givenCanvas);

      expect(givenCanvas.remove).toHaveBeenCalledWith(objToRemove);
      expect(objToRemove.canvas.remove).not.toHaveBeenCalled();
      expect(result).toBe(givenCanvas);
    });
  });

  describe('clearCanvasTextObjects()', () => {
    [
      'line1Text',
      'polygonLengthText',
      'polygonAreaText',
      'circleLengthText',
      'circleAreaText',
      'rectangleLengthText',
      'rectangleAreaText',
    ].forEach((textObjectName) => {
      it(`should remove ActiveCanvas.${textObjectName} from canvas`, () => {
        ActiveCanvas.canvas = { remove: jasmine.createSpy() } as any;
        Utilities.clearCanvasTextObjects();
        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(ActiveCanvas[textObjectName]);
      });
    });
  });

  describe('selectObjectsByGroup', function () {
    const annotations: any[] = [
      {
        id: 'id:1',
        type: 'line',
        groupType: 'arrow',
        counted: true,
        length: 25.73,
        set: function () {},
        setShadow: function () {},
      },
      {
        id: 'id:2',
        type: 'line',
        groupType: 'highlighterLine',
        counted: true,
        length: 35.96,
        set: function () {},
        setShadow: function () {},
      },
    ];

    describe('if annotationManager.showSegmentLength is true', function () {
      beforeEach(function () {
        Config.showSegmentLength = true;
      });

      annotations.forEach((annotation) => {
        it(`should not display decoration(s) for annotation with type="${annotation.type}", groupType="${annotation.groupType}"`, function () {
          spyOn(Selector, 'getObjectGroup').and.callFake(() => annotations);

          Decoration.attach(annotation, [{}, {}]);

          const annotationsByGroup = Utilities.selectObjectsByGroup('groupId');

          expect(annotation.updateDecorations).not.toHaveBeenCalled();
          expect(annotation.showDecorations).not.toHaveBeenCalled();

          expect(annotationsByGroup).toEqual(annotations);
        });
      });

      it(`should display decoration(s) for annotation with type="line", groupType="connectedLine"`, function () {
        const connectedLine: any = {
          id: 'id:1',
          type: 'line',
          groupType: 'connectedLine',
          counted: true,
          length: 25.73,
          set: function () {},
          setShadow: function () {},
        };
        spyOn(Selector, 'getObjectGroup').and.callFake(() => [connectedLine]);

        const annotationsByGroup = Utilities.selectObjectsByGroup('groupId');

        expect(connectedLine.updateDecorations).toHaveBeenCalled();
        expect(connectedLine.showDecorations).toHaveBeenCalledWith(true);

        expect(annotationsByGroup).toEqual([connectedLine]);
      });
    });

    describe('if annotationManager.showSegmentLength is false', function () {
      beforeEach(function () {
        Config.showSegmentLength = false;
      });

      it(`should NOT display decoration(s) for annotation with type="line", groupType="connectedLine"`, function () {
        const connectedLine: any = {
          id: 'id:1',
          type: 'line',
          groupType: 'connectedLine',
          counted: true,
          length: 25.73,
          set: function () {},
          setShadow: function () {},
        };
        spyOn(Selector, 'getObjectGroup').and.callFake(() => [connectedLine]);

        Decoration.attach(connectedLine, [{}, {}]);

        const annotationsByGroup = Utilities.selectObjectsByGroup('groupId');

        expect(connectedLine.updateDecorations).not.toHaveBeenCalled();
        expect(connectedLine.showDecorations).not.toHaveBeenCalled();

        expect(annotationsByGroup).toEqual([connectedLine]);
      });
    });
  });
});
