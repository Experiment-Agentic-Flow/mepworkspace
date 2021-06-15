import { TestBed } from '@angular/core/testing';
import { AnnotationsConstants } from '../config/annotation-constants';
import { AnnotationObjectStyler } from './annotation.object.styler';

describe('AnnotationObjectStyler', () => {
  let annotationObjectStyler: AnnotationObjectStyler;

  beforeEach(() => {
    annotationObjectStyler = TestBed.inject(AnnotationObjectStyler);
  });

  it('should create an instance', () => {
    expect(annotationObjectStyler).toBeTruthy();
  });

  describe('setSpecialStyle', function () {
    [
      { case: 'the object is undefine', obj: null },
      { case: 'the object.type = "text"', obj: { type: 'text' } },
      { case: 'the object has not groupType', obj: { groupType: null } },
    ].forEach((testCase: any) => {
      it(`should return if ${testCase.case}`, () => {
        annotationObjectStyler.setSpecialStyle(testCase.obj);

        if (testCase.obj) {
          expect(testCase.obj.stroke).toEqual(undefined);
          expect(testCase.obj.fill).toEqual(undefined);
          expect(testCase.obj.strokeDashArray).toEqual(undefined);
        }
      });
    });

    describe('highlighter', function () {
      [
        {
          groupType: AnnotationsConstants.GROUP_TYPE.highlighterLine,
          type: 'line',
          stroke: undefined,
          baseStroke: 'baseStroke',
        },
        {
          groupType: AnnotationsConstants.GROUP_TYPE.highlighterLine,
          type: 'circle',
          stroke: undefined,
          baseStroke: 'baseStroke',
        },
        {
          groupType: AnnotationsConstants.GROUP_TYPE.highlighter,
          type: 'path',
          stroke: undefined,
          baseStroke: 'baseStroke',
        },
        {
          groupType: AnnotationsConstants.GROUP_TYPE.highlighterLine,
          type: 'line',
          stroke: 'other',
          baseStroke: 'baseStroke',
        },
        {
          groupType: AnnotationsConstants.GROUP_TYPE.highlighterLine,
          type: 'circle',
          stroke: 'other',
          baseStroke: 'baseStroke',
        },
        {
          groupType: AnnotationsConstants.GROUP_TYPE.highlighter,
          type: 'path',
          stroke: 'other',
          baseStroke: 'baseStroke',
        },
      ].forEach((testCase) =>
        it(`should set stroke as baseStroke if the annotation groupType = '${testCase.groupType}' and type = '${testCase.type}'`, function () {
          const object: any = {
            groupType: testCase.groupType,
            type: testCase.type,
            baseStroke: testCase.baseStroke,
            stroke: testCase.stroke,
            setShadow: () => {},
            set: (obj) => Object.assign(object, obj),
          };

          annotationObjectStyler.setSpecialStyle(object, {});

          expect(object.stroke).toEqual(testCase.baseStroke);
          expect(object.strokeDashArray).toEqual(null);

          if (testCase.type === 'circle') {
            expect(object.fill).toEqual(testCase.baseStroke);
          } else {
            expect(object.fill).toEqual(null);
          }
        })
      );
    });
  });

  describe('convertHexToRGBA', () => {
    [
      ['#000000', 0.1, 'rgba(0,0,0,0.1)'],
      ['#aabbcc', 0.5, 'rgba(170,187,204,0.5)'],
      ['#ffffff', 1, 'rgba(255,255,255,1)'],
    ].forEach(([hex, opacity, rgba]) => {
      it(`should convert ${hex} and ${opacity} to ${rgba}`, () => {
        const result = annotationObjectStyler.convertHexToRGBA(hex as string, opacity as number);
        expect(result).toBe(rgba as string);
      });
    });
  });
});
