import { TestBed } from '@angular/core/testing';
import { AnnotationObjectInfo } from './annotation.object.info';

describe('AnnotationObjectInfo', () => {
  let annotationObjectInfo: AnnotationObjectInfo;

  beforeEach(() => {
    annotationObjectInfo = TestBed.inject(AnnotationObjectInfo);
  });

  describe('isTakeoffType', function () {
    [
      { expected: true, groupType: 'areaAnnotation' },
      { expected: false, groupType: 'connectedLine' }, // temporary
      { expected: false, groupType: 'pointGroup' }, // temporary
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
});
