import { TestBed } from '@angular/core/testing';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsConstants } from '../config/annotation-constants';
import { AnnotationObjectInfo } from './annotation.object.info';
const { GROUP_TYPE } = AnnotationsConstants;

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

  describe('isCountable', () => {
    [
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.pointGroup },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.searchResults },

      { expected: false, groupType: null },
      { expected: false, groupType: undefined },
      { expected: false, groupType: '' },
      { expected: false, groupType: 'nothing' },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.areaAnnotation },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.connectedPolygon },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.highlighter },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.highlighterLine },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.linkedView },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.rectangle },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.rectangleWorkspace },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.polygonWorkspace },
    ].forEach((testCase) =>
      it(`should return ${testCase.expected} for object's group type: ${testCase.groupType}`, function () {
        const testObject = { groupType: testCase.groupType };

        const result = annotationObjectInfo.isCountable(testObject);

        expect(result).toBe(testCase.expected);
      })
    );

    it(`should return false if given null`, function () {
      const result = annotationObjectInfo.isCountable(null);
      expect(result).toBe(false);
    });
  });

  describe('isLinked', () => {
    [
      { expected: true, isTakeoffType: true, takeoffId: 'foo42' },
      { expected: false, isTakeoffType: false, takeoffId: 'foo42' },
      { expected: false, isTakeoffType: true, takeoffId: null },
      { expected: false, isTakeoffType: true },
    ].forEach(({ expected, isTakeoffType, takeoffId }) => {
      it(`should return ${expected} when isTakeoffType is ${isTakeoffType} and takeoffId is ${takeoffId}`, () => {
        const typeSpy = spyOn(annotationObjectInfo, 'isTakeoffType').and.returnValue(isTakeoffType);
        const testObject = <any>{ takeoffId: takeoffId };

        const result = annotationObjectInfo.isLinked(testObject);

        expect(result).toBe(expected);
        expect(typeSpy).toHaveBeenCalledWith(testObject);
      });
    });
  });

  describe('canBeLinkedWithEstimating()', () => {
    let obj: Annotation;
    let nextTakeoffToolName: string;
    beforeEach(() => {
      obj = {
        groupType: GROUP_TYPE.connectedLine,
      } as Annotation;
      nextTakeoffToolName = GROUP_TYPE.connectedLine;
    });

    it('should return false if no object is selected', () => {
      obj = null;
      const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, nextTakeoffToolName);
      expect(result).toBe(false);
    });

    it('should return false if object is already linked', () => {
      obj.takeoffId = 'test-takeoff-id';
      const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, nextTakeoffToolName);
      expect(result).toBe(false);
    });

    describe('if object is unlinked', () => {
      it('should return false if object is different type than next takeoff', () => {
        nextTakeoffToolName = GROUP_TYPE.pointGroup;
        obj.groupType = GROUP_TYPE.connectedLine;

        const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, nextTakeoffToolName);

        expect(result).toBe(false);
      });

      it('should return true if object is "connectedLine" and next takeoff is "Length"', () => {
        nextTakeoffToolName = GROUP_TYPE.connectedLine;
        obj.groupType = GROUP_TYPE.connectedLine;

        const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, nextTakeoffToolName);

        expect(result).toBe(true);
      });

      it('should return true if object is "pointGroup" and next takeoff is "Count"', () => {
        nextTakeoffToolName = GROUP_TYPE.pointGroup;
        obj.groupType = GROUP_TYPE.pointGroup;

        const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, nextTakeoffToolName);

        expect(result).toBe(true);
      });

      it('should return true if object is "searchResults" and next takeoff is "Count"', () => {
        nextTakeoffToolName = GROUP_TYPE.pointGroup;
        obj.groupType = GROUP_TYPE.searchResults;

        const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, nextTakeoffToolName);

        expect(result).toBe(true);
      });

      it('should return true if object is "areaAnnotation" and next takeoff is "Area"', () => {
        nextTakeoffToolName = GROUP_TYPE.areaAnnotation;
        obj.groupType = GROUP_TYPE.areaAnnotation;

        const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, nextTakeoffToolName);

        expect(result).toBe(true);
      });

      it('should return false if next takeoff type is not supported', () => {
        nextTakeoffToolName = GROUP_TYPE.stickyNote;
        obj.groupType = GROUP_TYPE.stickyNote;

        const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, nextTakeoffToolName);

        expect(result).toBe(false);
      });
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

        const result = annotationObjectInfo.isWorkspace(testObject);

        expect(result).toBe(testCase.expected);
      })
    );
  });

  describe('supportsLock()', () => {
    [
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.areaAnnotation },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.arrow },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.circle },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedPolygon },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.highlighter },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.highlighterLine },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.linkedView },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.pointGroup },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.polygonWorkspace },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.rectangle },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.rectangleWorkspace },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.searchResults },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.stickyNote },

      { expected: false, groupType: null },
      { expected: false, groupType: undefined },
      { expected: false, groupType: '' },
    ].forEach((testCase) =>
      it(`should return ${testCase.expected} for group type ${testCase.groupType}`, function () {
        const testObject = { groupType: testCase.groupType };

        const result = annotationObjectInfo.supportsLock(testObject);

        expect(result).toBe(testCase.expected);
      })
    );
  });

  describe('supportAddToRun()', () => {
    [
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.pointGroup },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.searchResults },

      { expected: false, groupType: GROUP_TYPE.stickyNote },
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

  describe('isMultiPageRun', () => {
    [
      { expected: true, isMultiPageRun: true, multiPageId: 'some-id' },
      { expected: false, isMultiPageRun: false, multiPageId: null },
      { expected: false, isMultiPageRun: false, multiPageId: undefined },
    ].forEach((testCase) => {
      it(`should return ${testCase.expected} when isMultiPageRun is ${testCase.isMultiPageRun} and multiPageId is ${testCase.multiPageId}`, () => {
        const testObject = <any>{ multiPageId: testCase.multiPageId };
        const result = annotationObjectInfo.isMultiPageRun(testObject);

        expect(result).toBe(testCase.expected);
      });
    });

    it(`should return false when annotation group is null`, () => {
      const testObject = null;
      const result = annotationObjectInfo.isMultiPageRun(testObject);

      expect(result).toBe(false);
    });
  });

  describe('supportAddPointToLine()', () => {
    it('should return true if object is non-isometric line segment', () => {
      const testObject = {
        groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
        type: AnnotationsConstants.TYPE.line,
        isIsometric: false,
      };

      const result = AnnotationObjectInfo.supportAddPointToLine(testObject);

      expect(result).toBe(true);
    });

    [null, undefined, {}].forEach((testObject) => {
      it(`should return false when object is ${JSON.stringify(testObject)}`, () => {
        const result = AnnotationObjectInfo.supportAddPointToLine(testObject);

        expect(result).toBe(false);
      });
    });

    [
      { group: AnnotationsConstants.GROUP_TYPE.connectedLine, type: AnnotationsConstants.TYPE.line, isometric: true },
      { group: AnnotationsConstants.GROUP_TYPE.pointGroup, type: AnnotationsConstants.TYPE.line, isometric: false },
      { group: null, type: AnnotationsConstants.TYPE.line, isometric: false },
      {
        group: AnnotationsConstants.GROUP_TYPE.connectedLine,
        type: AnnotationsConstants.TYPE.circle,
        isometric: false,
      },
      { group: AnnotationsConstants.GROUP_TYPE.connectedLine, type: null, isometric: false },
    ].forEach(({ group, type, isometric }) => {
      it(`should return false when groupType is ${group}, type is ${type}, and isIsometric is ${isometric}`, () => {
        const testObject = { groupType: group, type: type, isIsometric: isometric };

        const result = AnnotationObjectInfo.supportAddPointToLine(testObject);

        expect(result).toBe(false);
      });
    });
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

  describe('haveMultipageLink', () => {
    [undefined, null, 'abc123'].forEach((objects) => {
      it(`should return false if value for objects is ${objects}`, () => {
        const result = annotationObjectInfo.haveMultipageLink(objects);
        expect(result).toBe(false);
      });
    });

    [
      undefined,
      { id: 'foo42' },
      { id: 'foo42', multiDrawingLink: { id: 'foo43' } },
      { id: 'foo42', multiDrawingLink: { id: 'foo43', linkRevisionId: 'PENDING' } },
    ].forEach((object) => {
      it(`should return false if the objects contain missing or incorrect values such as: ${JSON.stringify(
        object
      )}`, () => {
        const result = annotationObjectInfo.haveMultipageLink([object]);
        expect(result).toBe(false);
      });
    });

    it(`should return true if object has a multiDrawingLink with valid linkRevisionId`, () => {
      const arg = [
        { multiDrawingLink: { linkRevisionId: 'id1' } },
        { multiDrawingLink: { linkRevisionId: 'PENDING' } },
      ];
      const result = annotationObjectInfo.haveMultipageLink(arg);
      expect(result).toBe(true);
    });
  });

  describe('supportSplit', () => {
    [undefined, {}, { id: 'foo42', groupType: undefined }].forEach((clickedObject) => {
      it(`should return false if the clicked object is missing data such as: ${JSON.stringify(clickedObject)}`, () => {
        const result = annotationObjectInfo.supportSplit(clickedObject, [], []);
        expect(result).toBe(false);
      });
    });

    [undefined, null, 'abc123'].forEach((group) => {
      it(`should return false if the clicked object is valid but the group of objects is ${group}`, () => {
        const clickedObject = { id: 'foo42', groupType: 'connectedLine' };
        const result = annotationObjectInfo.supportSplit(clickedObject, group, []);
        expect(result).toBe(false);
      });
    });

    it(`should return false if there is a multipage link`, () => {
      spyOn(AnnotationObjectInfo.prototype, 'isLinked').and.returnValue(false);
      const multiSpy = spyOn(annotationObjectInfo, 'haveMultipageLink').and.returnValue(true);
      const clickedObject = { id: 'foo42', groupType: 'connectedLine' };
      const group = [{ id: 'group1', groupType: 'connectedLine' }];

      const result = annotationObjectInfo.supportSplit(clickedObject, group, []);

      expect(result).toBe(false);
      expect(multiSpy).toHaveBeenCalledWith(group);
    });

    describe('clicked object is in a point group or search results', () => {
      [undefined, null, 'abc123'].forEach((selectedObjects) => {
        it(`should return false when the selected objects (sub group) is ${selectedObjects}`, () => {
          spyOn(AnnotationObjectInfo.prototype, 'isLinked').and.returnValue(false);
          spyOn(annotationObjectInfo, 'haveMultipageLink').and.returnValue(false);
          const clickedObject = { id: 'foo42', groupType: 'pointGroup' };

          const result = annotationObjectInfo.supportSplit(clickedObject, [], selectedObjects);

          expect(result).toBe(false);
        });
      });

      ['pointGroup', 'searchResults'].forEach((type) => {
        it(`should return false when splitting ${type} and all points in group are selected`, () => {
          spyOn(AnnotationObjectInfo.prototype, 'isLinked').and.returnValue(false);
          spyOn(annotationObjectInfo, 'haveMultipageLink').and.returnValue(false);
          const clickedObject = { id: 'foo42', groupType: type };
          const selectedObjects = [
            { id: 'foo42', groupType: type },
            { id: 'bar43', groupType: type },
          ];
          const group = [
            { id: 'foo42', groupType: type },
            { id: 'bar43', groupType: type },
          ];

          const result = annotationObjectInfo.supportSplit(clickedObject, group, selectedObjects);

          expect(result).toBe(false);
        });
      });

      ['pointGroup', 'searchResults'].forEach((type) => {
        it(`should return true when splitting ${type} and NOT all points in group are selected`, () => {
          spyOn(AnnotationObjectInfo.prototype, 'isLinked').and.returnValue(false);
          spyOn(annotationObjectInfo, 'haveMultipageLink').and.returnValue(false);
          const clickedObject = { id: 'foo42', groupType: type };
          const selectedObjects = [{ id: 'foo42', groupType: type }];
          const group = [
            { id: 'foo42', groupType: type },
            { id: 'bar43', groupType: type },
          ];

          const result = annotationObjectInfo.supportSplit(clickedObject, group, selectedObjects);

          expect(result).toBe(true);
        });
      });
    });

    describe('clicked object is in a connected line', () => {
      [
        { position: 'first', objId: 'a1' },
        { position: 'last', objId: 'e5' },
      ].forEach(({ position, objId }) => {
        it(`should return false if splitting on ${position} point in line`, () => {
          spyOn(AnnotationObjectInfo.prototype, 'isLinked').and.returnValue(false);
          spyOn(annotationObjectInfo, 'haveMultipageLink').and.returnValue(false);

          const clickedObject = { id: objId, groupType: 'connectedLine', type: 'circle' };
          const selectedObjects = [clickedObject];

          const group = [
            { id: 'a1', groupType: 'connectedLine', type: 'circle' },
            { id: 'b2', groupType: 'connectedLine', type: 'line' },
            { id: 'c3', groupType: 'connectedLine', type: 'circle' },
            { id: 'd4', groupType: 'connectedLine', type: 'line' },
            { id: 'e5', groupType: 'connectedLine', type: 'circle' },
          ];

          const result = annotationObjectInfo.supportSplit(clickedObject, group, selectedObjects);

          expect(result).toBe(false);
        });
      });

      [
        { description: 'segment', objType: 'line', objId: 'b2', isIsometric: true },
        { description: 'point', objType: 'circle', objId: 'c3', isIsometric: true },
        { description: 'segment', objType: 'line', objId: 'd4', isIsometric: false },
        { description: 'point', objType: 'circle', objId: 'e5', isIsometric: false },
      ].forEach(({ description, objType, objId, isIsometric }) => {
        it(`should return ${!isIsometric} if splitting on ${description} and isIsometric is ${isIsometric}`, () => {
          spyOn(AnnotationObjectInfo.prototype, 'isLinked').and.returnValue(false);
          spyOn(annotationObjectInfo, 'haveMultipageLink').and.returnValue(false);

          const clickedObject = { id: objId, groupType: 'connectedLine', type: objType, isIsometric: isIsometric };
          const selectedObjects = [clickedObject];

          const group = [
            { id: 'a1', groupType: 'connectedLine', type: 'circle', isIsometric: true },
            { id: 'b2', groupType: 'connectedLine', type: 'line', isIsometric: true },
            { id: 'c3', groupType: 'connectedLine', type: 'circle', isIsometric: true },
            { id: 'd4', groupType: 'connectedLine', type: 'line', isIsometric: false },
            { id: 'e5', groupType: 'connectedLine', type: 'circle', isIsometric: false },
            { id: 'f6', groupType: 'connectedLine', type: 'line', isIsometric: true },
            { id: 'g7', groupType: 'connectedLine', type: 'circle', isIsometric: true },
          ];

          const result = annotationObjectInfo.supportSplit(clickedObject, group, selectedObjects);

          expect(result).toBe(!isIsometric);
        });
      });
    });

    describe('clicked object has unknown group type', () => {
      it(`should return false`, () => {
        spyOn(AnnotationObjectInfo.prototype, 'isLinked').and.returnValue(false);
        spyOn(annotationObjectInfo, 'haveMultipageLink').and.returnValue(false);
        const clickedObject = { id: 'foo42', groupType: 'mahnahmahnah' };
        const selectedObjects = [{ id: 'foo42', groupType: 'mahnahmahnah' }];
        const group = [
          { id: 'foo42', groupType: 'mahnahmahnah' },
          { id: 'bar43', groupType: 'mahnahmahnah' },
        ];

        const result = annotationObjectInfo.supportSplit(clickedObject, group, selectedObjects);

        expect(result).toBe(false);
      });
    });
  });

  describe('supportMerge', () => {
    it('should return false if input is not an array', () => {
      const result = annotationObjectInfo.supportMerge({});
      expect(result).toEqual(false);
    });

    it('should return false if input is an empty array', () => {
      const result = annotationObjectInfo.supportMerge([]);
      expect(result).toEqual(false);
    });

    it('should return false if valid group input and haveMultipageLink returns true', () => {
      spyOn(AnnotationObjectInfo.prototype, 'isLinked').and.returnValue(false);
      spyOn(annotationObjectInfo, 'haveMultipageLink').and.returnValue(true);
      const result = annotationObjectInfo.supportMerge([{}]);
      expect(result).toEqual(false);
    });

    it('should return false if valid group input but an object with incorrect group type exists', () => {
      spyOn(AnnotationObjectInfo.prototype, 'isLinked').and.returnValue(false);
      spyOn(annotationObjectInfo, 'haveMultipageLink').and.returnValue(false);
      const result = annotationObjectInfo.supportMerge([
        { groupType: AnnotationsConstants.GROUP_TYPE.polygonWorkspace },
        { groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
        { groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
      ]);
      expect(result).toEqual(false);
    });

    it('should return true if valid group input and only objects with valid group types exist', () => {
      spyOn(AnnotationObjectInfo.prototype, 'isLinked').and.returnValue(false);
      spyOn(annotationObjectInfo, 'haveMultipageLink').and.returnValue(false);
      const result = annotationObjectInfo.supportMerge([
        { groupType: AnnotationsConstants.GROUP_TYPE.searchResults },
        { groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
        { groupType: AnnotationsConstants.GROUP_TYPE.pointGroup },
      ]);
      expect(result).toEqual(true);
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

  describe('isPotentialCount', () => {
    it('should return only countable annoations', () => {
      const newGroups = <any>[
        {
          id: '1',
          annotations: <any>[{ id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 }],
        },
        {
          id: '2',
          annotations: <any>[
            { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.areaAnnotation, left: 200, top: 200 },
          ],
        },
      ];
      const expected = <any>[{ id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 }];
      expect(annotationObjectInfo.getCountableAnnotationsForGroups(newGroups)).toEqual(expected);
    });
  });

  describe('haveMultipageLink', () => {
    [
      { expected: true, multiLink: { linkRevisionId: 'LinkRevisionId' } },
      { expected: false, multiLink: { linkRevisionId: 'PENDING' } },
      { expected: false, multiLink: null },
      { expected: false, multiLink: undefined },
    ].forEach((testCase) => {
      it(`should return ${testCase.expected} when multiLink property is ${
        testCase.multiLink ? 'set' : testCase.multiLink
      }`, () => {
        const testArray = [<any>{ multiDrawingLink: testCase.multiLink }];
        const result = annotationObjectInfo.haveMultipageLink(testArray);

        expect(result).toBe(testCase.expected);
      });
    });

    [null, undefined].forEach((value) =>
      it(`should return false when annotation array is null or undefined`, () => {
        const result = annotationObjectInfo.haveMultipageLink(value);

        expect(result).toBe(false);
      })
    );
  });

  describe('isValidMultiPageRun', () => {
    [
      { expected: false, isMultiPageValue: false, hasMultiPageLink: false },
      { expected: false, isMultiPageValue: true, hasMultiPageLink: false },
      { expected: false, isMultiPageValue: false, hasMultiPageLink: true },
      { expected: true, isMultiPageValue: true, hasMultiPageLink: true },
    ].forEach((testCase) => {
      it(`should return ${testCase.expected} when isMultiPageValue is ${testCase.isMultiPageValue} and hasMultiPageLink is ${testCase.hasMultiPageLink}`, () => {
        const testObject = <any>{};
        spyOn(annotationObjectInfo, 'isMultiPageRun').and.returnValue(testCase.isMultiPageValue);
        spyOn(annotationObjectInfo, 'haveMultipageLink').and.returnValue(testCase.hasMultiPageLink);
        const result = annotationObjectInfo.isValidMultiPageRun(testObject);

        expect(result).toBe(testCase.expected);
      });
    });
  });

  describe('supportIncludeInCount', () => {
    [
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.connectedLine },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.pointGroup },
      { expected: true, groupType: AnnotationsConstants.GROUP_TYPE.searchResults },

      { expected: false, groupType: null },
      { expected: false, groupType: undefined },
      { expected: false, groupType: '' },
      { expected: false, groupType: 'nothing' },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.areaAnnotation },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.connectedPolygon },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.highlighter },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.highlighterLine },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.linkedView },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.rectangle },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.rectangleWorkspace },
      { expected: false, groupType: AnnotationsConstants.GROUP_TYPE.polygonWorkspace },
    ].forEach((testCase) =>
      it(`should return ${testCase.expected} for object's group type: ${testCase.groupType}`, () => {
        const object = { groupType: testCase.groupType } as Annotation;

        const result = annotationObjectInfo.supportIncludeInCount(object);

        expect(result).toBe(testCase.expected);
      })
    );

    it('should return false if object is null', () => {
      const result = annotationObjectInfo.supportIncludeInCount(null);

      expect(result).toBe(false);
    });

    it('should return false if object type is line', () => {
      const object = {
        groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
        type: AnnotationsConstants.TYPE.line,
      } as Annotation;

      const result = annotationObjectInfo.supportIncludeInCount(object);

      expect(result).toBe(false);
    });
  });

  describe('canGroupBeLinkedWithEstimating()', () => {
    [true, false].forEach((testcase) => {
      it('should call canBeLinkedWithEstimating()', () => {
        const groupType = 'connectedLine';
        const annotationGroup: AnnotationGroup = <any>{ annotations: [{ groupType: groupType }] };
        spyOn(annotationObjectInfo, 'canBeLinkedWithEstimating').and.returnValue(testcase);
        const result = annotationObjectInfo.canGroupBeLinkedWithEstimating(annotationGroup, groupType);
        expect(result).toBe(testcase);
        expect(annotationObjectInfo.canBeLinkedWithEstimating).toHaveBeenCalledOnceWith(
          annotationGroup.annotations[0],
          groupType
        );
      });
    });
  });
});
