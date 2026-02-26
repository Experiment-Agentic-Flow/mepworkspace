import { TestBed } from '@angular/core/testing';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  LengthTakeoffAnnotation,
  ManualCountTakeoffAnnotation,
  MultiDrawingLink,
  PENDING_MULTI_DRAWING_LINK_ID,
} from '@hcworkspace/shared/estimating/annotations/model';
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
      { expected: true, groupType: AnnotationGroupType.areaTakeoff },
      { expected: true, groupType: AnnotationGroupType.lengthTakeoff },
      { expected: true, groupType: AnnotationGroupType.manualCountTakeoff },
      { expected: true, groupType: AnnotationGroupType.autoCountTakeoff },

      { expected: false, groupType: null },
      { expected: false, groupType: undefined },
      { expected: false, groupType: '' },
      { expected: false, groupType: 'nothing' },
      { expected: false, groupType: AnnotationGroupType.polygon },
      { expected: false, groupType: AnnotationGroupType.dimension },
      { expected: false, groupType: AnnotationGroupType.freehandHighlighter },
      { expected: false, groupType: AnnotationGroupType.lineHighlighter },
      { expected: false, groupType: AnnotationGroupType.pen },
      { expected: false, groupType: AnnotationGroupType.linkedView },
      { expected: false, groupType: AnnotationGroupType.rectangle },
      { expected: false, groupType: AnnotationGroupType.rectangularWorkspace },
      { expected: false, groupType: AnnotationGroupType.polygonWorkspace },
    ].forEach((testCase) =>
      it(`should return ${testCase.expected} for object's group type: ${testCase.groupType}`, function () {
        const testObject = { groupType: testCase.groupType } as Annotation;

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
      { expected: true, groupType: AnnotationGroupType.lengthTakeoff },
      { expected: true, groupType: AnnotationGroupType.manualCountTakeoff },
      { expected: true, groupType: AnnotationGroupType.autoCountTakeoff },

      { expected: false, groupType: null },
      { expected: false, groupType: undefined },
      { expected: false, groupType: '' },
      { expected: false, groupType: 'nothing' },
      { expected: false, groupType: AnnotationGroupType.areaTakeoff },
      { expected: false, groupType: AnnotationGroupType.polygon },
      { expected: false, groupType: AnnotationGroupType.dimension },
      { expected: false, groupType: AnnotationGroupType.freehandHighlighter },
      { expected: false, groupType: AnnotationGroupType.pen },
      { expected: false, groupType: AnnotationGroupType.lineHighlighter },
      { expected: false, groupType: AnnotationGroupType.linkedView },
      { expected: false, groupType: AnnotationGroupType.rectangle },
      { expected: false, groupType: AnnotationGroupType.rectangularWorkspace },
      { expected: false, groupType: AnnotationGroupType.polygonWorkspace },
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
        const typeSpy = jest.spyOn(annotationObjectInfo, 'isTakeoffType').mockReturnValue(isTakeoffType);
        const testObject = <any>{ takeoffId: takeoffId };

        const result = annotationObjectInfo.isLinked(testObject);

        expect(result).toBe(expected);
        expect(typeSpy).toHaveBeenCalledWith(testObject);
      });
    });
  });

  describe('canBeLinkedWithEstimating()', () => {
    let obj: Annotation;
    let takeoffAnnotationGroupType: AnnotationGroupType;
    beforeEach(() => {
      obj = {
        groupType: AnnotationGroupType.lengthTakeoff,
      } as Annotation;
      takeoffAnnotationGroupType = AnnotationGroupType.lengthTakeoff;
    });

    it('should return false if no object is selected', () => {
      obj = null;
      const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, takeoffAnnotationGroupType);
      expect(result).toBe(false);
    });

    it('should return false if object is already linked', () => {
      (obj as LengthTakeoffAnnotation).takeoffId = 'test-takeoff-id';
      const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, takeoffAnnotationGroupType);
      expect(result).toBe(false);
    });

    describe('if object is unlinked', () => {
      it('should return false if obj has a different group type', () => {
        takeoffAnnotationGroupType = AnnotationGroupType.manualCountTakeoff;
        obj.groupType = AnnotationGroupType.lengthTakeoff;

        const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, takeoffAnnotationGroupType);

        expect(result).toBe(false);
      });

      it('should return true if object is lengthTakeoff and given group type is also lengthTakeoff', () => {
        takeoffAnnotationGroupType = AnnotationGroupType.lengthTakeoff;
        obj.groupType = AnnotationGroupType.lengthTakeoff;

        const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, takeoffAnnotationGroupType);

        expect(result).toBe(true);
      });

      it('should return true if object is manualCountTakeoff and given group type is also manualCountTakeoff', () => {
        takeoffAnnotationGroupType = AnnotationGroupType.manualCountTakeoff;
        obj.groupType = AnnotationGroupType.manualCountTakeoff;

        const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, takeoffAnnotationGroupType);

        expect(result).toBe(true);
      });

      it('should return true if object is manualCountTakeoff and given group type is manualCountTakeoff', () => {
        takeoffAnnotationGroupType = AnnotationGroupType.manualCountTakeoff;
        obj.groupType = AnnotationGroupType.autoCountTakeoff;

        const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, takeoffAnnotationGroupType);

        expect(result).toBe(true);
      });

      it('should return true if object is areaTakeoff and given group type is also areaTakeoff', () => {
        takeoffAnnotationGroupType = AnnotationGroupType.areaTakeoff;
        obj.groupType = AnnotationGroupType.areaTakeoff;

        const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, takeoffAnnotationGroupType);

        expect(result).toBe(true);
      });

      it('should return false if given group type is not supported', () => {
        takeoffAnnotationGroupType = AnnotationGroupType.note;
        obj.groupType = AnnotationGroupType.note;

        const result = annotationObjectInfo.canBeLinkedWithEstimating(obj, takeoffAnnotationGroupType);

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
      { expected: true, groupType: AnnotationGroupType.areaTakeoff },
      { expected: true, groupType: AnnotationGroupType.arrow },
      { expected: true, groupType: AnnotationGroupType.autoCountTakeoff },
      { expected: true, groupType: AnnotationGroupType.circle },
      { expected: true, groupType: AnnotationGroupType.dimension },
      { expected: true, groupType: AnnotationGroupType.freehandHighlighter },
      { expected: true, groupType: AnnotationGroupType.pen },
      { expected: true, groupType: AnnotationGroupType.image },
      { expected: true, groupType: AnnotationGroupType.lengthTakeoff },
      { expected: true, groupType: AnnotationGroupType.lineHighlighter },
      { expected: true, groupType: AnnotationGroupType.linkedView },
      { expected: true, groupType: AnnotationGroupType.manualCountTakeoff },
      { expected: true, groupType: AnnotationGroupType.note },
      { expected: true, groupType: AnnotationGroupType.polygon },
      { expected: true, groupType: AnnotationGroupType.avoidanceArea },
      { expected: true, groupType: AnnotationGroupType.polygonWorkspace },
      { expected: true, groupType: AnnotationGroupType.rectangle },
      { expected: true, groupType: AnnotationGroupType.rectangularWorkspace },

      { expected: false, groupType: 'not-an-annotation' },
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
      { expected: true, groupType: AnnotationGroupType.manualCountTakeoff },
      { expected: true, groupType: AnnotationGroupType.lengthTakeoff },
      { expected: true, groupType: AnnotationGroupType.autoCountTakeoff },
      { expected: true, groupType: AnnotationGroupType.pathway },

      { expected: false, groupType: AnnotationGroupType.note },
      { expected: false, groupType: null },
      { expected: false, groupType: undefined },
      { expected: false, groupType: '' },
    ].forEach((testCase) =>
      it(`should return ${testCase.expected} for object's groupType: ${testCase.groupType}`, function () {
        const testObject = { groupType: testCase.groupType } as Annotation;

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
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.line,
        isIsometric: false,
      } as Annotation;

      const result = AnnotationObjectInfo.supportAddPointToLine(testObject);

      expect(result).toBe(true);
    });

    [null, undefined, {}].forEach((testObject) => {
      it(`should return false when object is ${JSON.stringify(testObject)}`, () => {
        const result = AnnotationObjectInfo.supportAddPointToLine(testObject as Annotation);

        expect(result).toBe(false);
      });
    });

    [
      { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, isIsometric: true },
      { groupType: AnnotationGroupType.manualCountTakeoff, type: AnnotationType.line, isIsometric: false },
      { groupType: null, type: AnnotationType.line, isIsometric: false },
      { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, isIsometric: false },
      { groupType: AnnotationGroupType.lengthTakeoff, type: null, isIsometric: false },
    ].forEach(({ groupType, type, isIsometric }) => {
      it(`should return false when groupType is ${groupType}, type is ${type}, and isIsometric is ${isIsometric}`, () => {
        const testObject = { groupType, type, isIsometric } as Annotation;

        const result = AnnotationObjectInfo.supportAddPointToLine(testObject);

        expect(result).toBe(false);
      });
    });
  });

  describe('getAbsoluteCoords', function () {
    beforeEach(function () {
      jest
        .spyOn(annotationObjectInfo, 'getAbsoluteCoordsOffset')
        .mockImplementation(() => spyResults.annotationObjectInfo.getAbsoluteCoordsOffset);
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

  describe('haveNonPendingMultiDrawingLink', () => {
    [undefined, null].forEach((objects) => {
      it(`should return false if value for objects is ${objects}`, () => {
        const result = annotationObjectInfo.haveNonPendingMultiDrawingLink(objects);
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
        const result = annotationObjectInfo.haveNonPendingMultiDrawingLink([object as Annotation]);
        expect(result).toBe(false);
      });
    });

    it(`should return true if object has a multiDrawingLink with valid linkRevisionId`, () => {
      const annotations = [
        { multiDrawingLink: { linkRevisionId: 'id1' } },
        { multiDrawingLink: { linkRevisionId: 'PENDING' } },
      ] as Annotation[];
      const result = annotationObjectInfo.haveNonPendingMultiDrawingLink(annotations);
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

    [undefined, null].forEach((group) => {
      it(`should return false if the clicked object is valid but the group of objects is ${group}`, () => {
        const clickedObject = { id: 'foo42', groupType: AnnotationGroupType.lengthTakeoff };
        const result = annotationObjectInfo.supportSplit(clickedObject, group, []);
        expect(result).toBe(false);
      });
    });

    it(`should return false if there is a multi-page link`, () => {
      jest.spyOn(AnnotationObjectInfo.prototype, 'isLinked').mockReturnValue(false);
      const multiSpy = jest.spyOn(annotationObjectInfo, 'haveNonPendingMultiDrawingLink').mockReturnValue(true);
      const clickedObject = { id: 'foo42', groupType: AnnotationGroupType.lengthTakeoff };
      const group = [{ id: 'group1', groupType: AnnotationGroupType.lengthTakeoff }] as Annotation[];

      const result = annotationObjectInfo.supportSplit(clickedObject, group, []);

      expect(result).toBe(false);
      expect(multiSpy).toHaveBeenCalledWith(group);
    });

    describe('clicked object is in a point group or search results', () => {
      [undefined, null].forEach((selectedObjects) => {
        it(`should return false when the selected objects (sub group) is ${selectedObjects}`, () => {
          jest.spyOn(AnnotationObjectInfo.prototype, 'isLinked').mockReturnValue(false);
          jest.spyOn(annotationObjectInfo, 'haveNonPendingMultiDrawingLink').mockReturnValue(false);
          const clickedObject = { id: 'foo42', groupType: 'pointGroup' };

          const result = annotationObjectInfo.supportSplit(clickedObject, [], selectedObjects);

          expect(result).toBe(false);
        });
      });

      ['pointGroup', 'searchResults'].forEach((type) => {
        it(`should return false when splitting ${type} and all points in group are selected`, () => {
          jest.spyOn(AnnotationObjectInfo.prototype, 'isLinked').mockReturnValue(false);
          jest.spyOn(annotationObjectInfo, 'haveNonPendingMultiDrawingLink').mockReturnValue(false);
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
          jest.spyOn(AnnotationObjectInfo.prototype, 'isLinked').mockReturnValue(false);
          jest.spyOn(annotationObjectInfo, 'haveNonPendingMultiDrawingLink').mockReturnValue(false);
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
          jest.spyOn(AnnotationObjectInfo.prototype, 'isLinked').mockReturnValue(false);
          jest.spyOn(annotationObjectInfo, 'haveNonPendingMultiDrawingLink').mockReturnValue(false);

          const clickedObject = { id: objId, groupType: AnnotationGroupType.lengthTakeoff, type: 'circle' };
          const selectedObjects = [clickedObject];

          const group = [
            { id: 'a1', groupType: AnnotationGroupType.lengthTakeoff, type: 'circle' },
            { id: 'b2', groupType: AnnotationGroupType.lengthTakeoff, type: 'line' },
            { id: 'c3', groupType: AnnotationGroupType.lengthTakeoff, type: 'circle' },
            { id: 'd4', groupType: AnnotationGroupType.lengthTakeoff, type: 'line' },
            { id: 'e5', groupType: AnnotationGroupType.lengthTakeoff, type: 'circle' },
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
          jest.spyOn(AnnotationObjectInfo.prototype, 'isLinked').mockReturnValue(false);
          jest.spyOn(annotationObjectInfo, 'haveNonPendingMultiDrawingLink').mockReturnValue(false);

          const clickedObject = {
            id: objId,
            groupType: AnnotationGroupType.lengthTakeoff,
            type: objType,
            isIsometric: isIsometric,
          };
          const selectedObjects = [clickedObject];

          const group = [
            { id: 'a1', groupType: AnnotationGroupType.lengthTakeoff, type: 'circle', isIsometric: true },
            { id: 'b2', groupType: AnnotationGroupType.lengthTakeoff, type: 'line', isIsometric: true },
            { id: 'c3', groupType: AnnotationGroupType.lengthTakeoff, type: 'circle', isIsometric: true },
            { id: 'd4', groupType: AnnotationGroupType.lengthTakeoff, type: 'line', isIsometric: false },
            { id: 'e5', groupType: AnnotationGroupType.lengthTakeoff, type: 'circle', isIsometric: false },
            { id: 'f6', groupType: AnnotationGroupType.lengthTakeoff, type: 'line', isIsometric: true },
            { id: 'g7', groupType: AnnotationGroupType.lengthTakeoff, type: 'circle', isIsometric: true },
          ];

          const result = annotationObjectInfo.supportSplit(clickedObject, group, selectedObjects);

          expect(result).toBe(!isIsometric);
        });
      });
    });

    describe('clicked object has unknown group type', () => {
      it(`should return false`, () => {
        jest.spyOn(AnnotationObjectInfo.prototype, 'isLinked').mockReturnValue(false);
        jest.spyOn(annotationObjectInfo, 'haveNonPendingMultiDrawingLink').mockReturnValue(false);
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
      const result = annotationObjectInfo.supportMerge(undefined);
      expect(result).toEqual(false);
    });

    it('should return false if input is an empty array', () => {
      const result = annotationObjectInfo.supportMerge([]);
      expect(result).toEqual(false);
    });

    it('should return false if valid group input and haveNonPendingMultiDrawingLink returns true', () => {
      jest.spyOn(AnnotationObjectInfo.prototype, 'isLinked').mockReturnValue(false);
      jest.spyOn(annotationObjectInfo, 'haveNonPendingMultiDrawingLink').mockReturnValue(true);
      const result = annotationObjectInfo.supportMerge([{}]);
      expect(result).toEqual(false);
    });

    it('should return false if valid group input but an object with incorrect group type exists', () => {
      jest.spyOn(AnnotationObjectInfo.prototype, 'isLinked').mockReturnValue(false);
      jest.spyOn(annotationObjectInfo, 'haveNonPendingMultiDrawingLink').mockReturnValue(false);
      const result = annotationObjectInfo.supportMerge([
        { groupType: AnnotationGroupType.polygonWorkspace },
        { groupType: AnnotationGroupType.lengthTakeoff },
        { groupType: AnnotationGroupType.lengthTakeoff },
      ]);
      expect(result).toEqual(false);
    });

    it('should return true if valid group input and only objects with valid group types exist', () => {
      jest.spyOn(AnnotationObjectInfo.prototype, 'isLinked').mockReturnValue(false);
      jest.spyOn(annotationObjectInfo, 'haveNonPendingMultiDrawingLink').mockReturnValue(false);
      const result = annotationObjectInfo.supportMerge([
        { groupType: AnnotationGroupType.autoCountTakeoff },
        { groupType: AnnotationGroupType.lengthTakeoff },
        { groupType: AnnotationGroupType.manualCountTakeoff },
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
      const newGroups = [
        {
          id: '1',
          annotations: [{ id: '11', groupType: AnnotationGroupType.manualCountTakeoff, left: 100, top: 100 }],
        },
        {
          id: '2',
          annotations: [{ id: '11', groupType: AnnotationGroupType.areaTakeoff, left: 200, top: 200 }],
        },
      ] as AnnotationGroup[];
      const expected = [
        { id: '11', groupType: AnnotationGroupType.manualCountTakeoff, left: 100, top: 100 },
      ] as ManualCountTakeoffAnnotation[];
      expect(annotationObjectInfo.getCountableAnnotationsForGroups(newGroups)).toEqual(expected);
    });
  });

  describe('getValidMultiDrawingLink', () => {
    it('should return the link if it is valid', () => {
      const multiDrawingLink = {
        linkRevisionId: 'test-linkRevisionId',
      } as MultiDrawingLink;
      const group = {
        multiPageId: 'test-multiPageId',
        annotations: [
          {
            multiDrawingLink,
          },
        ],
      } as AnnotationGroup;

      const result = annotationObjectInfo.getValidMultiDrawingLink(group);

      expect(result).toBe(multiDrawingLink);
    });

    it('should return undefined if the link is pending', () => {
      const multiDrawingLink = {
        linkRevisionId: PENDING_MULTI_DRAWING_LINK_ID,
      } as MultiDrawingLink;
      const group = {
        multiPageId: 'test-multiPageId',
        annotations: [
          {
            multiDrawingLink,
          },
        ],
      } as AnnotationGroup;

      const result = annotationObjectInfo.getValidMultiDrawingLink(group);

      expect(result).toBeUndefined();
    });

    it('should return undefined if multi page id is not set', () => {
      const multiDrawingLink = {
        linkRevisionId: 'test-linkRevisionId',
      } as MultiDrawingLink;
      const group = {
        // multiPageId is not set
        annotations: [
          {
            multiDrawingLink,
          },
        ],
      } as AnnotationGroup;

      const result = annotationObjectInfo.getValidMultiDrawingLink(group);

      expect(result).toBeUndefined();
    });
  });

  describe('supportIncludeInCount', () => {
    [
      { expected: true, groupType: AnnotationGroupType.lengthTakeoff },
      { expected: true, groupType: AnnotationGroupType.manualCountTakeoff },
      { expected: true, groupType: AnnotationGroupType.autoCountTakeoff },

      { expected: false, groupType: null },
      { expected: false, groupType: undefined },
      { expected: false, groupType: '' },
      { expected: false, groupType: 'nothing' },
      { expected: false, groupType: AnnotationGroupType.areaTakeoff },
      { expected: false, groupType: AnnotationGroupType.polygon },
      { expected: false, groupType: AnnotationGroupType.dimension },
      { expected: false, groupType: AnnotationGroupType.freehandHighlighter },
      { expected: false, groupType: AnnotationGroupType.pen },
      { expected: false, groupType: AnnotationGroupType.lineHighlighter },
      { expected: false, groupType: AnnotationGroupType.linkedView },
      { expected: false, groupType: AnnotationGroupType.rectangle },
      { expected: false, groupType: AnnotationGroupType.rectangularWorkspace },
      { expected: false, groupType: AnnotationGroupType.polygonWorkspace },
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
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.line,
      } as Annotation;

      const result = annotationObjectInfo.supportIncludeInCount(object);

      expect(result).toBe(false);
    });
  });

  describe('canGroupBeLinkedWithEstimating()', () => {
    [true, false].forEach((expectedResult) => {
      it('should call canBeLinkedWithEstimating()', () => {
        const groupType = AnnotationGroupType.lengthTakeoff;
        const annotationGroup = { annotations: [{ groupType }] } as AnnotationGroup;
        jest.spyOn(annotationObjectInfo, 'canBeLinkedWithEstimating').mockReturnValue(expectedResult);

        const result = annotationObjectInfo.canGroupBeLinkedWithEstimating(annotationGroup, groupType);

        expect(result).toBe(expectedResult);
        expect(annotationObjectInfo.canBeLinkedWithEstimating).toHaveBeenCalledTimes(1);
        expect(annotationObjectInfo.canBeLinkedWithEstimating).toHaveBeenCalledWith(
          annotationGroup.annotations[0],
          groupType
        );
      });
    });
  });

  describe('supportConnectToEndpoint()', () => {
    [null, undefined, {}].forEach((testObject) => {
      it(`should return false when object is ${JSON.stringify(testObject)}`, () => {
        const result = annotationObjectInfo.supportConnectToEndpoint(testObject as Annotation);
        expect(result).toBe(false);
      });
    });

    [
      { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, isIsometric: false, expected: true },
      { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, isIsometric: true, expected: false },
      { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, isIsometric: false, expected: false },
      { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, isIsometric: true, expected: false },
      {
        groupType: AnnotationGroupType.manualCountTakeoff,
        type: AnnotationType.circle,
        isIsometric: false,
        expected: true,
      },
      {
        groupType: AnnotationGroupType.manualCountTakeoff,
        type: AnnotationType.line,
        isIsometric: false,
        expected: true,
      },
      { groupType: null, type: AnnotationType.line, isIsometric: false, expected: false },
      {
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.rectangle,
        isIsometric: false,
        expected: false,
      },
      { groupType: AnnotationGroupType.lengthTakeoff, type: null, isIsometric: false, expected: false },
      { groupType: AnnotationGroupType.image, type: AnnotationType.line, isIsometric: false, expected: false },
    ].forEach(({ groupType, type, isIsometric, expected }) => {
      it(`should return ${expected} when groupType is ${groupType}, type is ${type}, and isIsometric is ${isIsometric}`, () => {
        const testObject = { groupType, type, isIsometric } as Annotation;
        const result = annotationObjectInfo.supportConnectToEndpoint(testObject);
        expect(result).toBe(expected);
      });
    });
  });

  describe('supportSetEndpoint', () => {
    [AnnotationGroupType.manualCountTakeoff, AnnotationGroupType.autoCountTakeoff].forEach((groupType) => {
      it(`should return true when object is selected and group type is ${groupType}`, () => {
        const result = annotationObjectInfo.supportSetEndpoint({ groupType });
        expect(result).toBe(true);
      });
    });

    it('should return false when object is undefined', () => {
      const result = annotationObjectInfo.supportSetEndpoint(undefined);
      expect(result).toBe(false);
    });

    it(`should return false when object group type is not ${AnnotationGroupType.manualCountTakeoff} or ${AnnotationGroupType.autoCountTakeoff}`, () => {
      const result = annotationObjectInfo.supportSetEndpoint({ groupType: AnnotationGroupType.lengthTakeoff });
      expect(result).toBe(false);
    });
  });
});
