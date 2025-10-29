import { TestBed } from '@angular/core/testing';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  FreehandHighlighterAnnotation,
  PenAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { MockService } from 'ng-mocks';
import { AnnotationSerializer } from './annotation.serializer';
import { AnnotationObjectInfo } from './canvas/annotation.object.info';

describe('AnnotationSerializer', () => {
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationSerializer: AnnotationSerializer;

  beforeEach(() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);

    annotationSerializer = TestBed.configureTestingModule({
      providers: [
        {
          provide: AnnotationObjectInfo,
          useValue: annotationObjectInfo,
        },
      ],
    }).inject(AnnotationSerializer);
  });

  describe('serializeObject()', () => {
    it(`should include object's group coords offset`, function () {
      jest.spyOn(annotationObjectInfo, 'getAbsoluteCoords').mockReturnValue({ left: 23, top: 763 });
      let result = annotationSerializer.ungroup(
        annotationSerializer.groupRawShapes([
          annotationSerializer.serializeObject({
            left: 2,
            top: 16,
          }).rawShape,
        ]) as AnnotationGroup
      );
      expect(result[0].left).toBe(23);
      expect(result[0].top).toBe(763);

      jest.spyOn(annotationObjectInfo, 'getAbsoluteCoords').mockReturnValue({ left: 0, top: 0 });
      result = annotationSerializer.ungroup(
        annotationSerializer.groupRawShapes([
          annotationSerializer.serializeObject({
            left: 52,
            top: 126,
          }).rawShape,
        ]) as AnnotationGroup
      );
      expect(result[0].left).toBe(0);
      expect(result[0].top).toBe(0);
    });
  });

  describe('groupObjects()', () => {
    it('should group raw shapes', () => {
      jest.spyOn(annotationSerializer, 'groupRawShapes');
      const objects = [
        {
          rawShape: JSON.stringify({
            id: '1',
          }),
        },
        {
          rawShape: JSON.stringify({
            id: '2',
          }),
        },
      ];

      annotationSerializer.groupObjects(objects, 'test-takeoff-id');

      expect(annotationSerializer.groupRawShapes).toHaveBeenCalledWith(
        [
          JSON.stringify({
            id: '1',
          }),
          JSON.stringify({
            id: '2',
          }),
        ],
        'test-takeoff-id'
      );
    });
  });

  describe('groupRawShapes()', () => {
    it('should return null annotation if rawShape cannot be parsed', () => {
      const result = annotationSerializer.groupRawShapes(['undefined']);
      expect(result.annotations[0]).toBeNull();
    });
    it('should trim temporary properties from rawShape (like `ones reset on load by setting special style)', () => {
      const result = annotationSerializer.groupRawShapes([
        JSON.stringify({
          fill: 'rgba(112, 105, 110, 1)',
          stroke: 'rgba(107, 32, 112, 1)',
          strokeDashArray: 'rgba(97, 110, 116, 1)',
          vertexStroke: 'rgba(104, 101, 114, 1)',
          somethingElse: 'rgba(0, 0, 0, 1)',
        }),
      ]);

      const annotation = result.annotations[0];
      expect(annotation['fill']).not.toBeDefined();
      expect(annotation['stroke']).not.toBeDefined();
      expect(annotation['strokeDashArray']).not.toBeDefined();
      expect(annotation['vertexStroke']).not.toBeDefined();
      expect(annotation['somethingElse']).toEqual('rgba(0, 0, 0, 1)');
    });

    it('should trim falsy properties from rawShape except numbers', () => {
      const result = annotationSerializer.groupRawShapes([
        JSON.stringify({
          falsy0: undefined,
          falsy1: null,
          truthy0: {},
          falsy2: 0,
          falsy3: '',
          truthy1: 1,
          truthy2: 'test',
          truthy3: [],
        }),
      ]);

      const annotation = result.annotations[0];
      expect(annotation['falsy0']).not.toBeDefined();
      expect(annotation['falsy1']).not.toBeDefined();
      expect(annotation['falsy2']).toEqual(0);
      expect(annotation['falsy3']).not.toBeDefined();
      expect(annotation['truthy0']).toEqual({});
      expect(annotation['truthy1']).toEqual(1);
      expect(annotation['truthy2']).toEqual('test');
      expect(annotation['truthy3']).toEqual([]);
    });

    it('should set the sourceName on the annotation group', () => {
      const result = annotationSerializer.groupRawShapes([
        JSON.stringify({
          sourceName: 'test Source',
        }),
      ]);

      expect(result.sourceName).toEqual('test Source');
    });

    describe('angle', () => {
      [
        { existing: 90 * 0, expected: 90 * 0 },
        { existing: 90 * 1, expected: 90 * 1 },
        { existing: 90 * 2, expected: 90 * 2 },
        { existing: 90 * 3, expected: 90 * 3 },
        { existing: 90 * 4, expected: 90 * 0 },
        { existing: 90 * 5, expected: 90 * 1 },
        { existing: 90 * 235, expected: 90 * 3 },
        { existing: 90 * -1, expected: 90 * -1 },
        { existing: 90 * -2, expected: 90 * -2 },
        { existing: 90 * -3, expected: 90 * -3 },
        { existing: 90 * -4, expected: 90 * 0 },
        { existing: 90 * -5, expected: 90 * -1 },
        { existing: undefined, expected: undefined },
        { existing: null, expected: undefined },
      ].forEach((testCase) =>
        it(`should reduce angle ${testCase.existing} to ${testCase.expected}`, () => {
          const result = annotationSerializer.groupRawShapes([
            JSON.stringify({
              angle: testCase.existing,
            }),
          ]);
          if (testCase.expected == undefined) expect(result.annotations[0].angle).toBeUndefined();
          else expect(result.annotations[0].angle).toBeCloseTo(testCase.expected);
        })
      );
    });

    describe('newTakeoffId', () => {
      it('should be set to every annotation if given', () => {
        const result = annotationSerializer.groupRawShapes(
          [
            JSON.stringify({
              id: '1',
            }),
            JSON.stringify({
              id: '2',
            }),
          ],
          'new-takeoff-id'
        );

        expect(result.annotations[0]).toEqual({
          id: '1',
          takeoffId: 'new-takeoff-id',
        } as Annotation);
        expect(result.annotations[1]).toEqual({
          id: '2',
          takeoffId: 'new-takeoff-id',
        } as Annotation);
      });

      it('should NOT be set to any annotation if NOT given', () => {
        const result = annotationSerializer.groupRawShapes([
          JSON.stringify({
            id: '1',
          }),
          JSON.stringify({
            id: '2',
          }),
        ]);

        expect(result.annotations[0]).toEqual({
          id: '1',
        } as Annotation);
        expect(result.annotations[1]).toEqual({
          id: '2',
        } as Annotation);
      });
    });

    describe('user', () => {
      it('should be set group.user from annotation when you call groupRawShapes and group.user is undefined', () => {
        const result = annotationSerializer.groupRawShapes(
          [
            JSON.stringify({
              id: '1',
              userName: 'username1',
            }),
            JSON.stringify({
              id: '2',
              userName: 'username2',
            }),
          ],
          'new-takeoff-id'
        );

        expect(result.user.name).toEqual('username1');
      });
    });

    it('should set the highlighterPath property for free hand highlighter annotation', () => {
      jest.spyOn(annotationObjectInfo, 'getAbsoluteCoords').mockReturnValue({ left: 0, top: 0 });
      const { rawShape } = annotationSerializer.serializeObject({
        id: 1,
        groupType: AnnotationGroupType.freehandHighlighter,
        path: [
          ['M', 15.267, 45.785],
          ['L', 742.359, 754.324, 985.759],
        ],
      });
      const result = annotationSerializer.groupRawShapes<FreehandHighlighterAnnotation>([rawShape]);

      const annotation = result.annotations[0] as FreehandHighlighterAnnotation;
      expect(annotation.highlighterPath).toEqual('[["M",15.267,45.785],["L",742.359,754.324,985.759]]');
    });

    it('should set the penPath property for pen annotation', () => {
      jest.spyOn(annotationObjectInfo, 'getAbsoluteCoords').mockReturnValue({ left: 0, top: 0 });
      const { rawShape } = annotationSerializer.serializeObject({
        id: 1,
        groupType: AnnotationGroupType.pen,
        path: [
          ['M', 15.267, 45.785],
          ['L', 742.359, 754.324, 985.759],
        ],
      });
      const result = annotationSerializer.groupRawShapes<PenAnnotation>([rawShape]);

      const annotation = result.annotations[0] as PenAnnotation;
      expect(annotation.penPath).toEqual('[["M",15.267,45.785],["L",742.359,754.324,985.759]]');
    });

    ['baseStrokeDashArray'].forEach((property) => {
      it(`should allow null value for "${property}"`, () => {
        const annotation = { id: '1' };
        annotation[property] = null;

        const result = annotationSerializer.groupRawShapes([JSON.stringify(annotation)]);

        expect((result.annotations[0] as any).baseStrokeDashArray).toBeNull();
      });
    });
  });

  describe('group()', () => {
    it('should return undefined annotation if annotations cannot be parsed', () => {
      const result = annotationSerializer.group(undefined);
      expect(result).toEqual({ annotations: undefined });
    });

    it('should set the sourceName on the annotation group', () => {
      const result = annotationSerializer.group([{ sourceName: 'test Source' }] as UngroupedAnnotation[]);

      expect(result.sourceName).toEqual('test Source');
    });

    ['baseStrokeDashArray'].forEach((property) => {
      it(`should allow null value for "${property}"`, () => {
        const annotation = { id: '1' };
        annotation[property] = null;

        const result = annotationSerializer.groupRawShapes([JSON.stringify(annotation)]);

        expect((result.annotations[0] as any).baseStrokeDashArray).toBeNull();
      });
    });

    it('should return null for annotations which are null', () => {
      const result = annotationSerializer.group([null] as UngroupedAnnotation[]);

      expect(result.annotations[0]).toBeNull();
    });

    describe('user', () => {
      it('should be set group.user from annotation when you call group and group.user is undefined', () => {
        const result = annotationSerializer.group([
          {
            id: '1',
            userName: 'username1',
          },
          {
            id: '2',
            userName: 'username2',
          },
        ] as UngroupedAnnotation[]);

        expect(result.user.name).toEqual('username1');
      });
    });
  });

  describe('ungroup()', () => {
    it('should set group properties to each annotation', () => {
      const result = annotationSerializer.ungroup({
        annotations: [{ id: '1' }, { id: '2' }],
        detailScaleMultiplier: 3,
        workspaceId: 'test-workspace-id',
        user: { id: 'user1-id', name: 'Zaphod' },
        multiPageId: 'test-multipage-id',
        subJobId: 'test-subjob-id',
        totalIsoLength: 100,
        description: 'test-description',
        customDescription: 'test-custom-description',
        sourceName: 'test-source-name',
      } as AnnotationGroup);

      expect(result[0]).toEqual({
        id: '1',
        userName: 'Zaphod',
        userId: 'user1-id',
        detailScaleMultiplier: 3,
        workspaceId: 'test-workspace-id',
        multiPageId: 'test-multipage-id',
        subJobId: 'test-subjob-id',
        totalIsoLength: 100,
        description: 'test-description',
        customDescription: 'test-custom-description',
        sourceName: 'test-source-name',
      } as UngroupedAnnotation);

      expect(result[1]).toEqual({
        id: '2',
        userName: 'Zaphod',
        userId: 'user1-id',
        detailScaleMultiplier: 3,
        workspaceId: 'test-workspace-id',
        multiPageId: 'test-multipage-id',
        subJobId: 'test-subjob-id',
        totalIsoLength: 100,
        description: 'test-description',
        customDescription: 'test-custom-description',
        sourceName: 'test-source-name',
      } as UngroupedAnnotation);
    });

    it('should set the path property for free hand highlighter annotation', () => {
      jest.spyOn(annotationObjectInfo, 'getAbsoluteCoords').mockReturnValue({ left: 0, top: 0 });
      const serialized = annotationSerializer.serializeObject({
        id: '1',
        groupType: AnnotationGroupType.freehandHighlighter,
        path: [
          ['M', 15.267, 45.785],
          ['L', 742.359, 754.324, 985.759],
        ],
      });
      const grouped = annotationSerializer.groupRawShapes([serialized.rawShape]) as AnnotationGroup;
      const result = annotationSerializer.ungroup(grouped);
      expect(result[0]['path']).toEqual([
        ['M', 15.267, 45.785],
        ['L', 742.359, 754.324, 985.759],
      ]);
    });

    it('should set userName', () => {
      const result = annotationSerializer.ungroup({
        user: {
          id: 'test-user-id',
          name: 'Zaphod Beeblebrox',
        },
        annotations: [{}],
      } as AnnotationGroup);

      expect(result[0].userName).toBe('Zaphod Beeblebrox');
    });

    it('should set description', () => {
      const result = annotationSerializer.ungroup({
        description: 'test-description',
        annotations: [{}],
      } as AnnotationGroup);

      expect(result[0].description).toBe('test-description');
    });
  });

  describe('getAnnotationObjectsAsAnnotationGroup', () => {
    it(`should use a new annotation group when group does not exist`, () => {
      const mockObject = {
        groupType: AnnotationGroupType.manualCountTakeoff,
        groupId: 'a1',
        id: 'foo42',
        takeoffId: 'takeoffId',
        multiPageId: 'multiPageId',
      } as UngroupedAnnotation;
      const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }] as (UngroupedAnnotation & {
        rawShape: string;
      })[];
      const spyGroupObjects = jest.spyOn(annotationSerializer, 'groupObjects').mockReturnValue({
        annotations: mockCanvasObjects,
        order: 1,
      });

      const result = annotationSerializer.getAnnotationObjectsAsAnnotationGroup<Annotation>(
        mockCanvasObjects,
        'c3',
        'b2',
        null
      );

      expect(result).toEqual({
        id: 'a1',
        drawingId: 'c3',
        estimateId: 'b2',
        estimateLineItemId: 'takeoffId',
        annotations: mockCanvasObjects,
        multiPageId: 'multiPageId',
        order: 1,
        subJobId: null,
        totalIsoLength: null,
      } as AnnotationGroup);
      expect(spyGroupObjects).toHaveBeenCalledWith(mockCanvasObjects);
    });

    it(`should use a new annotation group when group does not exist and take totalIsoLength from rawShape for isometric`, () => {
      const mockObject = {
        groupType: AnnotationGroupType.areaTakeoff,
        groupId: 'a1',
        id: 'foo42',
        takeoffId: 'takeoffId',
        multiPageId: 'multiPageId',
        isIsometric: true,
      } as UngroupedAnnotation;
      const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }] as (UngroupedAnnotation & {
        rawShape: string;
      })[];
      mockCanvasObjects[1].rawShape = JSON.stringify({ totalIsoLength: 20 });
      const spyGroupObjects = jest.spyOn(annotationSerializer, 'groupObjects').mockReturnValue({
        annotations: mockCanvasObjects,
        order: 1,
      });

      const result = annotationSerializer.getAnnotationObjectsAsAnnotationGroup<Annotation>(
        mockCanvasObjects,
        'c3',
        'b2',
        'subJobId'
      );

      expect(result).toEqual({
        id: 'a1',
        drawingId: 'c3',
        estimateId: 'b2',
        estimateLineItemId: 'takeoffId',
        annotations: mockCanvasObjects,
        multiPageId: 'multiPageId',
        order: 1,
        subJobId: 'subJobId',
        totalIsoLength: 20,
      } as AnnotationGroup);
      expect(spyGroupObjects).toHaveBeenCalledWith(mockCanvasObjects);
    });

    it(`should use a new annotation group when group does not exist and set totalIsoLength to undefined when rawShape is invalid and annotation is isometric`, () => {
      const mockObject = {
        groupType: AnnotationGroupType.areaTakeoff,
        groupId: 'a1',
        id: 'foo42',
        takeoffId: 'takeoffId',
        multiPageId: 'multiPageId',
        isIsometric: true,
      } as UngroupedAnnotation;
      const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }] as (UngroupedAnnotation & {
        rawShape: string;
      })[];
      const spyGroupObjects = jest.spyOn(annotationSerializer, 'groupObjects').mockReturnValue({
        annotations: mockCanvasObjects,
        order: 1,
      });

      const result = annotationSerializer.getAnnotationObjectsAsAnnotationGroup<Annotation>(
        mockCanvasObjects,
        'c3',
        'b2',
        'subJobId'
      );

      expect(result).toEqual({
        id: 'a1',
        drawingId: 'c3',
        estimateId: 'b2',
        estimateLineItemId: 'takeoffId',
        annotations: mockCanvasObjects,
        multiPageId: 'multiPageId',
        order: 1,
        subJobId: 'subJobId',
        totalIsoLength: undefined,
      } as AnnotationGroup);
      expect(spyGroupObjects).toHaveBeenCalledWith(mockCanvasObjects);
    });

    it(`should use existing annotation group`, () => {
      const mockObject = {
        groupType: AnnotationGroupType.areaTakeoff,
        groupId: 'a1',
        id: 'foo42',
        takeoffId: 'takeoffId',
        isIsometric: false,
      } as UngroupedAnnotation;
      const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }] as (UngroupedAnnotation & {
        rawShape: string;
      })[];

      const spyGroupObjects = jest.spyOn(annotationSerializer, 'groupObjects').mockReturnValue({
        annotations: mockCanvasObjects,
      });

      const existingGroup = {
        id: 'a1',
        drawingId: 'c3',
        estimateId: 'b9',
        measureType: null,
        estimateLineItemId: null,
        annotations: [],
        user: { id: 'asdf1', name: 'pirithous' },
        order: 1,
      } as AnnotationGroup;

      const result = annotationSerializer.getAnnotationObjectsAsAnnotationGroup<Annotation>(
        mockCanvasObjects,
        'c3',
        'b2',
        'subJobId',
        existingGroup
      );

      expect(result).toEqual({
        ...existingGroup,
        annotations: mockCanvasObjects,
        totalIsoLength: null,
      });

      expect(spyGroupObjects).toHaveBeenCalledWith(mockCanvasObjects);
    });

    it(`should use existing annotation group even when isometric`, () => {
      const mockObject = {
        groupType: AnnotationGroupType.areaTakeoff,
        groupId: 'a1',
        id: 'foo42',
        takeoffId: 'takeoffId',
        isIsometric: true,
        order: 1,
      } as UngroupedAnnotation;
      const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }] as (UngroupedAnnotation & {
        rawShape: string;
      })[];

      mockCanvasObjects[1].rawShape = JSON.stringify({ totalIsoLength: 20 });

      const spyGroupObjects = jest.spyOn(annotationSerializer, 'groupObjects').mockReturnValue({
        annotations: mockCanvasObjects,
      });

      const existingGroup = {
        id: 'a1',
        drawingId: 'c3',
        estimateId: 'b9',
        measureType: null,
        estimateLineItemId: null,
        annotations: [],
        user: { id: 'asdf1', name: 'pirithous' },
        order: 1,
      } as AnnotationGroup;

      const result = annotationSerializer.getAnnotationObjectsAsAnnotationGroup<Annotation>(
        mockCanvasObjects,
        'c3',
        'b2',
        'subJobId',
        existingGroup
      );

      expect(result).toEqual({
        ...existingGroup,
        annotations: mockCanvasObjects,
        totalIsoLength: 20,
      });

      expect(spyGroupObjects).toHaveBeenCalledWith(mockCanvasObjects);
    });
  });
});
