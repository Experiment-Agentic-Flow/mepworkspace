import { TestBed } from '@angular/core/testing';
import { AnnotationsConstants } from '../config/annotation-constants';
import { AnnotationObjectInfo } from './annotation.object.info';

describe('AnnotationObjectInfo', () => {
  let annotationObjectInfo: AnnotationObjectInfo;

  beforeEach(() => {
    annotationObjectInfo = TestBed.inject(AnnotationObjectInfo);
  });

  describe('isTakeoffType', () => {
    [
      { expected: true, groupType: 'areaAnnotation' },
      { expected: true, groupType: 'connectedLine' },
      { expected: true, groupType: 'pointGroup' },
      { expected: true, groupType: 'searchResults' },

      { expected: false, groupType: null },
      { expected: false, groupType: undefined },
      { expected: false, groupType: '' },
      { expected: false, groupType: 'nothing' },
      { expected: false, groupType: 'connectedPolygon' },
      { expected: false, groupType: 'dimensionLine' },
      { expected: false, groupType: 'highlighter' },
      { expected: false, groupType: 'highlighterLine' },
      { expected: false, groupType: 'linkedView' },
      { expected: false, groupType: 'rectangle' },
      { expected: false, groupType: 'rectangleWorkspace' },
      { expected: false, groupType: 'polygonWorkspace' },
    ].forEach((testCase) =>
      it(`should return ${testCase.expected} for object's group type: ${testCase.groupType}`, function () {
        const testObject = { groupType: testCase.groupType };

        const result = annotationObjectInfo.isTakeoffType(testObject);

        expect(result).toBe(testCase.expected);
      })
    );

    it(`should return false if given null`, function () {
      const result = annotationObjectInfo.isTakeoffType(null);
      expect(result).toBe(false);
    });
  });

  describe('isWorkspace()', () => {
    [
      { expected: true, type: 'rectangleWorkspace' },
      { expected: true, type: 'polygonWorkspace' },

      { expected: false, type: 'circle' },
      { expected: false, type: 'line' },
      { expected: false, type: 'rectangle' },
      { expected: false, type: null },
      { expected: false, type: undefined },
      { expected: false, type: '' },
      { expected: false, type: 'nothing' },
    ].forEach((testCase) =>
      it(`should return ${testCase.expected} for object's type: ${testCase.type}`, function () {
        const testObject = { groupType: testCase.type };

        const result = AnnotationObjectInfo.isWorkspace(testObject);

        expect(result).toBe(testCase.expected);
      })
    );
  });

  describe('supportAddToRun()', () => {
    [
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.pointGroup },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.searchResults },

      { expected: false, groupType: null },
      { expected: false, groupType: undefined },
      { expected: false, groupType: '' },
    ].forEach((testCase) =>
      it(`should return ${testCase.expected} for object's groupType: ${testCase.groupType}`, function () {
        const testObject = { groupType: testCase.groupType };

        const result = AnnotationObjectInfo.supportAddToRun(testObject);

        expect(result).toBe(testCase.expected);
      })
    );
  });
});
