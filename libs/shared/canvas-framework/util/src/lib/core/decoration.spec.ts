import { TestBed } from '@angular/core/testing';
import { AnnotationObjectInfo, ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import Config from '../config/config';
import { DecorationSpecialTypes } from '../models/decoration-special-types';
import Calculate from './calculate';
import Decoration from './decoration';

describe('Decoration', () => {
  let annotationObjectInfo: AnnotationObjectInfo;
  let decoration: Decoration;

  beforeEach(() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    (annotationObjectInfo.getAbsoluteCoordsOffset as jasmine.Spy).and.returnValue({
      left: 0,
      top: 0,
    });

    spyOn(Calculate, 'getCircleOffsetPoint').and.callFake((x, y) => ({ x, y }));

    spyOn(ObjectUtils, 'remove');

    decoration = TestBed.configureTestingModule({
      providers: [
        {
          provide: AnnotationObjectInfo,
          useValue: annotationObjectInfo,
        },
      ],
    }).inject(Decoration);
  });

  describe('attach()', () => {
    let decorations;
    let objWithDecorations;
    beforeEach(function () {
      decorations = [
        {
          id: 'decoration-0-id',
          sendToBack: jasmine.createSpy('decoration 0 sendToBack'),
          set: () => {},
        },
        {
          id: 'decoration-1-id',
          sendToBack: jasmine.createSpy('decoration 1 sendToBack'),
          set: () => {},
        },
      ];

      objWithDecorations = {
        canvas: { add: jasmine.createSpy('obj canvas add') },
      };
      decoration.attach(objWithDecorations, decorations[0]);
      decoration.attach(objWithDecorations, decorations[1]);
    });

    describe('showDecorations(true)', function () {
      it('if object is not visible (object.visible falsy), should remove each decorations', function () {
        objWithDecorations.visible = false;

        objWithDecorations.showDecorations(true);

        expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[0]);
        expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[1]);
      });

      it('should call object.updateDecorations(true)', function () {
        spyOn(objWithDecorations, 'updateDecorations').and.callThrough();
        objWithDecorations.showDecorations(true);

        expect(objWithDecorations.updateDecorations).toHaveBeenCalledWith(true);
      });

      describe('if object is visible (object.visible truthy)', function () {
        beforeEach(function () {
          objWithDecorations.visible = true;
        });

        it('if object is already visible (decoration.isVisible truthy), should do nothing', function () {
          objWithDecorations.isVisible = true;

          objWithDecorations.showDecorations(true);

          expect(ObjectUtils.remove).not.toHaveBeenCalled();
          expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();
        });

        describe('if object is NOT already visible (decoration.isVisible falsy)', function () {
          beforeEach(function () {
            objWithDecorations.isVisible = false;
          });

          it('if cannot show decoration, should do nothing', function () {
            objWithDecorations.counted = false;
            objWithDecorations.adder = 0;
            objWithDecorations.elevation = 0;
            decorations[0].persist = false;
            decorations[1].persist = false;

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();
          });

          it('show adder decoration', function () {
            objWithDecorations.adder = 1;
            Config.showAdderAndElevation = true;

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.adderDecoration;

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);

            expect(decorations[0].visible).toBe(true);
            expect(decorations[0].isVisible).toBe(true);
            expect(decorations[0].hidden).toBe(false);
          });

          it('show yellow arrow when linkDecoration', function () {
            objWithDecorations.adder = 1;
            objWithDecorations.text = '3';
            Config.showAdderAndElevation = false;

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.linkDecoration;
            decorations[0].persist = true;

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);

            expect(decorations[0].visible).toBe(true);
            expect(decorations[0].isVisible).toBe(true);
            expect(decorations[0].hidden).toBe(false);
          });

          it('skip adder decoration', function () {
            objWithDecorations.adder = 1;
            Config.showAdderAndElevation = false;

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.adderDecoration;

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();

            expect(decorations[0].visible).toBe(false);
            expect(decorations[0].isVisible).toBe(false);
            expect(decorations[0].hidden).toBe(true);
          });

          it('show elevation decoration', function () {
            objWithDecorations.elevation = 1;
            Config.showAdderAndElevation = true;

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.elevationDecoration;

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);

            expect(decorations[0].visible).toBe(true);
            expect(decorations[0].isVisible).toBe(true);
            expect(decorations[0].hidden).toBe(false);
          });

          it('show text decoration', function () {
            objWithDecorations.elevation = 1;
            Config.showPointText = true;

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = 'textDecoration';

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);

            expect(decorations[0].visible).toBe(true);
            expect(decorations[0].isVisible).toBe(true);
            expect(decorations[0].hidden).toBe(false);
          });

          it('skip elevation decoration', function () {
            objWithDecorations.elevation = 1;
            Config.showAdderAndElevation = false;

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.elevationDecoration;

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();

            expect(decorations[0].visible).toBe(false);
            expect(decorations[0].isVisible).toBe(false);
            expect(decorations[0].hidden).toBe(true);
          });

          it('show cross point decoration (no flatten)', function () {
            objWithDecorations.elevation = 1;
            Config.showAdderAndElevation = false;

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.crossPoint;

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);

            expect(decorations[0].visible).toBe(true);
            expect(decorations[0].isVisible).toBe(true);
            expect(decorations[0].hidden).toBe(false);

            expect(decorations[0].sendToBack).not.toHaveBeenCalled();
          });

          it('show cross point decoration (and flatten)', function () {
            objWithDecorations.elevation = 1;
            Config.showAdderAndElevation = false;

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.crossPoint;

            objWithDecorations.showDecorations(true, true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);

            expect(decorations[0].visible).toBe(true);
            expect(decorations[0].isVisible).toBe(true);
            expect(decorations[0].hidden).toBe(false);

            expect(decorations[0].sendToBack).toHaveBeenCalled();
          });
        });
      });
    });

    describe('showDecorations(false)', function () {
      it('if object is not visible (object.visible falsy), should remove each decorations', function () {
        objWithDecorations.visible = false;

        objWithDecorations.showDecorations(false);

        expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[0]);
        expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[1]);
      });

      describe('if object is visible (object.visible truthy)', function () {
        beforeEach(function () {
          objWithDecorations.visible = true;

          objWithDecorations.decorations.length = 1;
        });

        it('if decoration is cross point, should do nothing', function () {
          decorations[0].specialType = DecorationSpecialTypes.crossPoint;

          objWithDecorations.showDecorations(false);

          expect(ObjectUtils.remove).not.toHaveBeenCalled();
          expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();
        });

        describe('if decoration persists', function () {
          beforeEach(function () {
            decorations[0].persist = true;
          });

          describe('if showing adder and elevation', function () {
            beforeEach(function () {
              Config.showAdderAndElevation = true;
              decorations[0].specialType = DecorationSpecialTypes.adderDecoration;
            });

            it('should show decoration if it is NOT visible', function () {
              decorations[0].isVisible = false;

              objWithDecorations.showDecorations(false);

              expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);
              expect(ObjectUtils.remove).not.toHaveBeenCalled();

              expect(decorations[0].visible).toBe(true);
              expect(decorations[0].isVisible).toBe(true);
            });

            it('should do nothing if it is visible', function () {
              decorations[0].isVisible = true;

              objWithDecorations.showDecorations(false);

              expect(ObjectUtils.remove).not.toHaveBeenCalled();
              expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();
            });
          });

          it('should hide decoration, if not showing adder and elevation', function () {
            Config.showAdderAndElevation = false;

            objWithDecorations.showDecorations(false);

            expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[0]);
            expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();

            expect(decorations[0].visible).toBe(false);
            expect(decorations[0].isVisible).toBe(false);
          });
        });

        it('should hide decoration, if it does NOT persist', function () {
          decorations[0].persist = false;

          objWithDecorations.showDecorations(false);

          expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[0]);
          expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();

          expect(decorations[0].visible).toBe(false);
          expect(decorations[0].isVisible).toBe(false);
        });
      });
    });

    describe('removeDecorations()', function () {
      it('should remove each decoration', function () {
        objWithDecorations.removeDecorations();

        expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[0]);
        expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[1]);
      });

      it('should clear obj.decorations', function () {
        objWithDecorations.removeDecorations();

        expect(objWithDecorations.decorations.length).toBe(0);
      });
    });
  });

  describe('getDecorationBindingPoint', function () {
    it('happy', function () {
      const result = decoration.getDecorationBindingPoint(
        {
          left: 5,
          top: 11,
        },
        { offset: 0, position: '' }
      );

      expect(result.x).toEqual(5);
      expect(result.y).toEqual(11);
    });

    it('should add group coords offset', function () {
      (annotationObjectInfo.getAbsoluteCoordsOffset as jasmine.Spy).and.returnValue({
        left: 4,
        top: 32,
      });

      const result = decoration.getDecorationBindingPoint(
        {
          left: 5,
          top: 11,
        },
        { offset: 0, position: '' }
      );

      expect(result.x).toEqual(9);
      expect(result.y).toEqual(43);
    });
  });

  describe('drawCrossPoint', () => {
    it('should return two fabric Lines', () => {
      const results = Decoration.drawCrossPoint(1, 1, 1, null);

      expect(results.line1).toBeDefined();
      expect(results.line2).toBeDefined();
    });

    it('should set identical lineOptions for both lines', () => {
      const lineOptions = {
        fill: 'rgba(15, 15, 15, 0.77)',
        stroke: 'rgba(15, 15, 15, 0.77)',
        strokeDashArray: null,
        strokeWidth: 2,
        originX: 'center',
        originY: 'center',
        selectable: false,
        locked: true,
        isBehind: false,
        specialType: 'crossPoint',
        position: 'center',
      } as any;

      const lineSpy = spyOn(fabric, 'Line').and.callThrough();

      Decoration.drawCrossPoint(1, 1, 1, null);

      expect(lineSpy).toHaveBeenCalledTimes(2);
      expect(lineSpy.calls.first().args[1]).toEqual(lineOptions);
      expect(lineSpy.calls.mostRecent().args[1]).toEqual(lineOptions);
    });

    it('should set expected x,y coordinates for the two lines', () => {
      const multiplier = 2.5;
      const x = 2;
      const y = 4;
      const radius = 5;
      const line1Coords = [
        x - radius * multiplier,
        y + radius * multiplier,
        x + radius * multiplier,
        y - radius * multiplier,
      ];
      const line2Coords = [
        x + radius * multiplier,
        y + radius * multiplier,
        x - radius * multiplier,
        y - radius * multiplier,
      ];

      const lineSpy = spyOn(fabric, 'Line').and.callThrough();

      Decoration.drawCrossPoint(x, y, radius, null);

      expect(lineSpy).toHaveBeenCalledTimes(2);
      expect(lineSpy.calls.first().args[0]).toEqual(line1Coords);
      expect(lineSpy.calls.mostRecent().args[0]).toEqual(line2Coords);
    });

    it('should return two fabric Lines', () => {
      const results = <any>Decoration.drawLink({ position: 'left', multiDrawingLink: <any>{} });
      const expected = <any>{
        fill: '#FFBE00',
        specialType: 'linkDecoration',
      };
      expect(results.specialType).toEqual(expected.specialType);
      expect(results.fill).toEqual(expected.fill);
    });
  });

  describe('drawLengthText', () => {
    it('should emit buildLengthDecoration', () => {
      const lengthDecoration = {
        specialType: DecorationSpecialTypes.lengthDecoration,
      } as any as fabric.Text;
      const textSpy = spyOn(fabric, 'Text').and.returnValue(lengthDecoration);

      const emits: fabric.Text[] = [];
      decoration.buildLengthDecoration$.subscribe((lengthDecoration) => {
        if (lengthDecoration) {
          emits.push(lengthDecoration);
        }
      });

      const options = { groupType: 'group-Type' };
      const result = Decoration.drawLengthText('mock-text', options);

      expect(result).toEqual(lengthDecoration);
      expect(textSpy).toHaveBeenCalledOnceWith(
        'mock-text',
        jasmine.objectContaining({ ...options, specialType: DecorationSpecialTypes.lengthDecoration })
      );
      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(lengthDecoration);
    });
  });

  describe('updateDecorationText', () => {
    [
      { specialType: DecorationSpecialTypes.lengthDecoration, isChanged: true },
      { specialType: DecorationSpecialTypes.areaDecoration, isChanged: true },
      { specialType: DecorationSpecialTypes.perimeterDecoration, isChanged: true },
      { specialType: DecorationSpecialTypes.adderDecoration, isChanged: true },
      { specialType: DecorationSpecialTypes.elevationDecoration, isChanged: false },
      { specialType: DecorationSpecialTypes.textDecoration, isChanged: false },
      { specialType: DecorationSpecialTypes.linkDecoration, isChanged: false },
      { specialType: 'default', isChanged: false },
    ].forEach(({ specialType, isChanged }) => {
      it(`should return ${isChanged} if decoration of type ${specialType} is changed by updateDecorationText`, () => {
        const object = { length: 1, area: 1, permimeter: 1, adder: 1 };
        const decoration = { specialType: specialType, text: specialType };

        const result = Decoration.updateDecorationText(object, decoration) !== specialType;

        expect(result).toBe(isChanged);
      });
    });
  });
});
