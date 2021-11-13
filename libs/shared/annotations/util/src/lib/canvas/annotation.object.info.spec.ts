import { TestBed } from '@angular/core/testing';
import { AnnotationsConstants } from '../config/annotation-constants';
import { AnnotationObjectInfo } from './annotation.object.info';

describe('AnnotationObjectInfo', () => {
  let annotationObjectInfo: AnnotationObjectInfo;

  let spyResults;

  beforeEach(() => {
    annotationObjectInfo = TestBed.inject(AnnotationObjectInfo);

    spyResults = {
      annotationObjectInfo: {
        getAbsoluteCoordsOffset: { left: 0, top: 0 },
      },
    };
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

  describe('getAbsoluteCoords', function () {
    beforeEach(function () {
      spyOn(annotationObjectInfo, 'getAbsoluteCoordsOffset').and.callFake(
        () => spyResults.annotationObjectInfo.getAbsoluteCoordsOffset
      );
    });

    [null, undefined].forEach((obj) =>
      it(`should return (0,0) if given object is falsy (${JSON.stringify(obj)})`, function () {
        const result = annotationObjectInfo.getAbsoluteCoords(obj);
        expect(result.left).toBe(0);
        expect(result.top).toBe(0);
      })
    );

    it(`should return coords with added group offset`, function () {
      spyResults.annotationObjectInfo.getAbsoluteCoordsOffset.left = 5;
      spyResults.annotationObjectInfo.getAbsoluteCoordsOffset.top = 36;
      const obj = { left: 23, top: 54 };

      const result = annotationObjectInfo.getAbsoluteCoords(obj);

      expect(result.left).toBe(28);
      expect(result.top).toBe(90);
    });
  });

  describe('supportSplit', () => {
    [undefined, {}, { id: 'foo42', groupType: undefined }].forEach(value => {
      it(`should return false if the clicked object is missing data such as: ${JSON.stringify(value)}`, () => {
        const result = AnnotationObjectInfo.supportSplit(value, null, null);
        expect(result).toBe(false);
      });
    });

    it(`should return false if there is a multipage link`, () => {
      const pageSpy = spyOn(AnnotationObjectInfo, 'haveMultipageLink').and.returnValue(true);
      const clickedObject = { id: 'foo42', groupType: 'connectedLine' };

      const result = AnnotationObjectInfo.supportSplit(clickedObject, null, null);

      expect(result).toBe(false);
      expect(pageSpy).toHaveBeenCalledWith(clickedObject);
    });

    describe('clicked object is in a point group', () => {
      [
        { selectedObjects: undefined, group: null },
        { selectedObjects: [], group: null },
        { selectedObjects: null, group: [] },
        { selectedObjects: null, group: undefined },
      ].forEach(({ selectedObjects, group }) => {
        it(`should return false when selectedObjects is ${JSON.stringify(selectedObjects)} and group is ${JSON.stringify(group)}`, () => {
          spyOn(AnnotationObjectInfo, 'haveMultipageLink').and.returnValue(false);
          const clickedObject = { id: 'foo42', groupType: 'pointGroup' };
          
          const result = AnnotationObjectInfo.supportSplit(clickedObject, selectedObjects, group);

          expect(result).toBe(false);
        });
      });

      it(`should return false if attempting to split a group when all points in the group are selected`, () => {
        spyOn(AnnotationObjectInfo, 'haveMultipageLink').and.returnValue(false);
        const clickedObject = { id: 'foo42', groupType: 'pointGroup' };
        const selectedObjects = [{ id: 'foo42', groupType: 'pointGroup' }, { id: 'bar43', groupType: 'pointGroup' }];
        const group = [{ id: 'foo42', groupType: 'pointGroup' }, { id: 'bar43', groupType: 'pointGroup' }];
  
        const result = AnnotationObjectInfo.supportSplit(clickedObject, selectedObjects, group);
  
        expect(result).toBe(false);
      });

      it(`should return true if attempting to split a group when only some of the points in the group are selected`, () => {
        spyOn(AnnotationObjectInfo, 'haveMultipageLink').and.returnValue(false);
        const clickedObject = { id: 'foo42', groupType: 'pointGroup' };
        const selectedObjects = [{ id: 'foo42', groupType: 'pointGroup' }];
        const group = [{ id: 'foo42', groupType: 'pointGroup' }, { id: 'bar43', groupType: 'pointGroup' }];
  
        const result = AnnotationObjectInfo.supportSplit(clickedObject, selectedObjects, group);
  
        expect(result).toBe(true);
      });
    });

    describe('clicked object is in a connected line', () => {
      [undefined, null].forEach((value) => {
        it(`should return false when group is ${JSON.stringify(value)}`, () => {
          spyOn(AnnotationObjectInfo, 'haveMultipageLink').and.returnValue(false);
          const clickedObject = { id: 'foo42', groupType: 'connectedLine' };
          
          const result = AnnotationObjectInfo.supportSplit(clickedObject, null, value);

          expect(result).toBe(false);
        });
      });

      [
        { position: 'first', objId: 'a1' },
        { position: 'last', objId: 'e5' }
      ].forEach(({ position, objId }) => {
        it(`should return false if attempting to split on ${position} point in line`, () => {
          spyOn(AnnotationObjectInfo, 'haveMultipageLink').and.returnValue(false);
  
          const clickedObject = { id: objId, groupType: 'connectedLine', type: 'circle' };
          const selectedObjects = [ clickedObject ];
  
          const group = [
            { id: 'a1', groupType: 'connectedLine', type: 'circle' }, 
            { id: 'b2', groupType: 'connectedLine', type: 'line' },
            { id: 'c3', groupType: 'connectedLine', type: 'circle' },
            { id: 'd4', groupType: 'connectedLine', type: 'line' },
            { id: 'e5', groupType: 'connectedLine', type: 'circle' }
          ];
          
          const result = AnnotationObjectInfo.supportSplit(clickedObject, selectedObjects, group);
    
          expect(result).toBe(false);
        });
      });

      [
        { description: 'segment', objType: 'line', objId: 'b2' },
        { description: 'point', objType: 'circle', objId: 'c3' }
      ].forEach(({ description, objType, objId }) => {

        it(`should return true if attempting to split on ${description} within a line`, () => {
          spyOn(AnnotationObjectInfo, 'haveMultipageLink').and.returnValue(false);
  
          const clickedObject = { id: objId, groupType: 'connectedLine', type: objType };
          const selectedObjects = [ clickedObject ];
  
          const group = [
            { id: 'a1', groupType: 'connectedLine', type: 'circle' }, 
            { id: 'b2', groupType: 'connectedLine', type: 'line' },
            { id: 'c3', groupType: 'connectedLine', type: 'circle' },
            { id: 'd4', groupType: 'connectedLine', type: 'line' },
            { id: 'e5', groupType: 'connectedLine', type: 'circle' }
          ];
          
          const result = AnnotationObjectInfo.supportSplit(clickedObject, selectedObjects, group);
    
          expect(result).toBe(true);
        });
      });
    });

    describe('clicked object is search results', () => {
      it(`should return true`, () => {
        spyOn(AnnotationObjectInfo, 'haveMultipageLink').and.returnValue(false);
        const clickedObject = { id: 'foo42', groupType: 'searchResults' };
        const selectedObjects = [{ id: 'foo42', groupType: 'searchResults' }];
        const group = [{ id: 'foo42', groupType: 'searchResults' }, { id: 'bar43', groupType: 'pointGroup' }];
  
        const result = AnnotationObjectInfo.supportSplit(clickedObject, selectedObjects, group);
  
        expect(result).toBe(true);
      });
    });

    describe('clicked object has unknown group type', () => {
      it(`should return false`, () => {
        spyOn(AnnotationObjectInfo, 'haveMultipageLink').and.returnValue(false);
        const clickedObject = { id: 'foo42', groupType: 'mah-nah-mah-nah' };
        const selectedObjects = [{ id: 'foo42', groupType: 'searchResults' }];
        const group = [{ id: 'foo42', groupType: 'searchResults' }, { id: 'bar43', groupType: 'pointGroup' }];
  
        const result = AnnotationObjectInfo.supportSplit(clickedObject, selectedObjects, group);
  
        expect(result).toBe(false);
      });
    });
  });

  describe('getAbsoluteCoordsOffset', function () {
    [null, undefined].forEach((obj) =>
      it(`should return (0,0) if given object is falsy (${JSON.stringify(obj)})`, function () {
        const result = annotationObjectInfo.getAbsoluteCoordsOffset(obj);
        expect(result.left).toBe(0);
        expect(result.top).toBe(0);
      })
    );

    it(`should return (0,0) if given object does not have a group`, function () {
      const obj = { left: 23, top: 54 };
      const result = annotationObjectInfo.getAbsoluteCoordsOffset(obj);
      expect(result.left).toBe(0);
      expect(result.top).toBe(0);
    });

    it(`should return group coords if given object has a group`, function () {
      const obj = { left: 23, top: 54, group: { left: 5, top: 36 } };
      const result = annotationObjectInfo.getAbsoluteCoordsOffset(obj);
      expect(result.left).toBe(5);
      expect(result.top).toBe(36);
    });
  });
});
