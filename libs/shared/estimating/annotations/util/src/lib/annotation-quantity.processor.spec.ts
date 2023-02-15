import { TestBed } from '@angular/core/testing';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import {
  Annotation,
  DrawingCount,
  MultiDrawingLink,
} from 'libs/shared/estimating/annotations/model/src/lib/annotation.model';
import { MockService } from 'ng-mocks';
import { AnnotationQuantityProcessor } from './annotation-quantity.processor';
import { AnnotationObjectInfo } from './canvas/annotation.object.info';
import { AnnotationsConstants } from './config/annotation-constants';
const { TYPE, GROUP_TYPE } = AnnotationsConstants;

describe('AnnotationQuantityProcessor', () => {
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;

  beforeEach(() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    TestBed.configureTestingModule({
      providers: [{ provide: AnnotationObjectInfo, useValue: annotationObjectInfo }],
    });

    annotationQuantityProcessor = TestBed.inject(AnnotationQuantityProcessor);
  });

  describe('getGroupQuantities', () => {
    it('should return quantities of annotations', () => {
      const mockQuantities = {
        totalCount: 1,
        countedCount: 2,
        totalSegments: 3,
        countedSegments: 4,
        totalLength: 5,
        countedLength: 6,
        totalArea: 0,
      };
      spyOn(annotationQuantityProcessor, 'getQuantities').and.returnValue(mockQuantities);
      const annotations = [] as Annotation[];
      const group = { annotations } as AnnotationGroup;

      const result = annotationQuantityProcessor.getGroupQuantities(group);

      expect(annotationQuantityProcessor.getQuantities).toHaveBeenCalledWith(annotations);
      expect(result).toBe(mockQuantities);
    });

    it('should return quantities of multi page run group', () => {
      (annotationObjectInfo.isValidMultiPageRun as jasmine.Spy).and.returnValue(true);

      const expectedResult = {
        totalCount: 9,
        countedCount: 9,
        totalSegments: 6,
        countedSegments: 6,
        totalLength: 55,
        countedLength: 55,
        totalArea: 0,
      };

      const allCounts: DrawingCount[] = [
        {
          revisionId: 'drawingId1',
          drawingName: 'drawingName1',
          groupId: 'gr1',
          segment: 1,
          count: 2,
          length: 15,
          linkPointId: 'lp1',
        },
        {
          revisionId: 'drawingId2',
          drawingName: 'drawingName2',
          groupId: 'gr2',
          segment: 2,
          count: 3,
          length: 15,
          linkPointId: 'lp3',
        },
        {
          revisionId: 'drawingId2',
          drawingName: 'drawingName2',
          groupId: 'gr2',
          segment: 2,
          count: 3,
          length: 15,
          linkPointId: 'lp4',
        },
        {
          revisionId: 'drawingId1',
          drawingName: 'drawingName1',
          groupId: 'gr3',
          segment: 3,
          count: 4,
          length: 25,
          linkPointId: 'lp5',
        },
      ];
      const annotationGroup1 = {
        multiPageId: 'multiPageId',
        annotations: [
          { id: 'id1', groupId: 'gr1' },
          { id: 'id2', groupId: 'gr1' },
          {
            id: 'id3',
            groupId: 'gr1',
            multiDrawingLink: { allCounts: allCounts, linkRevisionId: 'linkId' } as MultiDrawingLink,
          },
        ] as Annotation[],
      } as AnnotationGroup;

      let result = annotationQuantityProcessor.getGroupQuantities(annotationGroup1);
      expect(result).toEqual(expectedResult);

      const annotationGroup2 = {
        multiPageId: 'multiPageId',
        annotations: [
          {
            id: 'id12',
            groupId: 'gr2',
            multiDrawingLink: { allCounts: allCounts, linkRevisionId: 'linkId' } as MultiDrawingLink,
          },
          { id: 'id22', groupId: 'gr2' },
          {
            id: 'id32',
            groupId: 'gr2',
            multiDrawingLink: { allCounts: allCounts, linkRevisionId: 'linkId' } as MultiDrawingLink,
          },
        ] as Annotation[],
      } as AnnotationGroup;

      result = annotationQuantityProcessor.getGroupQuantities(annotationGroup2);
      expect(result).toEqual(expectedResult);

      const annotationGroup3 = {
        multiPageId: 'multiPageId',
        annotations: [
          {
            id: 'id13',
            groupId: 'gr3',
            multiDrawingLink: { allCounts: allCounts, linkRevisionId: 'linkId' } as MultiDrawingLink,
          },
          { id: 'id23', groupId: 'gr3' },
          { id: 'id33', groupId: 'gr3' },
        ] as Annotation[],
      } as AnnotationGroup;

      result = annotationQuantityProcessor.getGroupQuantities(annotationGroup3);
      expect(result).toEqual(expectedResult);
    });

    it('should contains quantities of currentRun annotations for multi page group', () => {
      (annotationObjectInfo.isValidMultiPageRun as jasmine.Spy).and.returnValue(true);

      const allCounts: DrawingCount[] = [
        {
          revisionId: 'drawingId1',
          drawingName: 'drawingName1',
          groupId: 'gr1',
          segment: 1,
          count: 2,
          length: 15,
          linkPointId: 'lp1',
        },
        {
          revisionId: 'drawingId2',
          drawingName: 'drawingName2',
          groupId: 'gr2',
          segment: 2,
          count: 3,
          length: 15,
          linkPointId: 'lp3',
        },
      ];

      const annotationGroup = {
        multiPageId: 'multiPageId',
        annotations: [
          { id: 'id1', groupId: 'gr1' },
          { id: 'id2', groupId: 'gr1' },
          {
            id: 'id3',
            groupId: 'gr1',
            multiDrawingLink: { allCounts: allCounts, linkRevisionId: 'linkId' } as MultiDrawingLink,
          },
        ] as Annotation[],
      } as AnnotationGroup;

      spyOn(annotationQuantityProcessor, 'getQuantities').and.returnValue({
        totalCount: 5,
        countedCount: 4,
        totalSegments: 7,
        countedSegments: 6,
        totalLength: 25,
        countedLength: 21,
        totalArea: 0,
      });

      const result = annotationQuantityProcessor.getGroupQuantities(annotationGroup, true);
      expect(result).toEqual({
        countedCount: 9,
        countedLength: 51,
        countedSegments: 9,
        totalArea: 0,
        totalCount: 10,
        totalLength: 55,
        totalSegments: 10,
      });
    });

    it('should return quantities of currentRun annotations for multi page group that has multilink id but no valid linked annotations', () => {
      (annotationObjectInfo.isValidMultiPageRun as jasmine.Spy).and.returnValue(false);
      const annotationGroup = {
        multiPageId: 'multiPageId',
        annotations: [
          { id: 'id1', groupId: 'gr1' },
          { id: 'id2', groupId: 'gr1' },
          { id: 'id3', groupId: 'gr1' },
        ] as Annotation[],
      } as AnnotationGroup;

      spyOn(annotationQuantityProcessor, 'getQuantities').and.returnValue({
        totalCount: 5,
        countedCount: 4,
        totalSegments: 7,
        countedSegments: 6,
        totalLength: 25,
        countedLength: 21,
        totalArea: 0,
      });

      const result = annotationQuantityProcessor.getGroupQuantities(annotationGroup, true);
      expect(result).toEqual({
        totalCount: 5,
        countedCount: 4,
        totalSegments: 7,
        countedSegments: 6,
        totalLength: 25,
        countedLength: 21,
        totalArea: 0,
      });
    });
  });

  describe('getQuantities()', () => {
    it(`should only add an annotation to the countedLength if
      length > 0
      groupType is not equal to pointGroup
      counted is true`, () => {
      const groupCount = annotationQuantityProcessor.getQuantities([
        { groupType: GROUP_TYPE.connectedLine, type: 'testline', length: -1, counted: true },
        { groupType: GROUP_TYPE.connectedLine, type: 'testline', length: 1, counted: true },
        { groupType: GROUP_TYPE.pointGroup, type: 'testline', length: 10, counted: true },
        { groupType: GROUP_TYPE.connectedLine, type: 'testline', length: 100, counted: false },
        { groupType: 'test', type: 'testline', length: 1000, counted: null },
        { groupType: 'test', type: 'testline', length: 10000 },
      ] as Annotation[]);

      expect(groupCount.countedLength).toEqual(1);
    });

    it(`should not add an annotation to the countedLength if groupType equals connectedLine but type doesnt end in line
      length > 0
      groupType is not equal to pointGroup
      counted is true`, () => {
      const groupCount = annotationQuantityProcessor.getQuantities([
        { groupType: GROUP_TYPE.connectedLine, type: 'testline', length: 100, counted: true },
        { groupType: GROUP_TYPE.connectedLine, type: TYPE.circle, length: 1, counted: true },
      ] as Annotation[]);

      expect(groupCount.countedLength).toEqual(100);
    });

    it('should not return length for search results', () => {
      const result = annotationQuantityProcessor.getQuantities([
        { groupType: GROUP_TYPE.searchResults, type: TYPE.circle, length: 3, counted: true },
        { groupType: GROUP_TYPE.searchResults, type: TYPE.circle, length: 4, counted: true },
      ] as Annotation[]);
      expect(result.countedLength).toBe(0);
      expect(result.totalLength).toBe(0);
    });

    it('countedCount should include every counted circle', () => {
      const annotations = [
        { type: TYPE.circle, counted: true },
        { type: TYPE.circle, counted: true },
      ] as Annotation[];
      const result = annotationQuantityProcessor.getQuantities(annotations);
      expect(result.countedCount).toEqual(2);
    });

    it('countedLength should have only 2 decimals', () => {
      const annotations = [
        { type: TYPE.line, length: 10.12, counted: true },
        { type: TYPE.line, length: 12.222, counted: true },
      ] as Annotation[];
      const result = annotationQuantityProcessor.getQuantities(annotations);
      expect(result.countedLength).toEqual(22.34);
    });

    it('totalArea should have only 2 decimals', () => {
      const annotations = [{ type: TYPE.circle, area: 12.345, groupType: GROUP_TYPE.areaAnnotation }] as Annotation[];
      const result = annotationQuantityProcessor.getQuantities(annotations);
      expect(result.totalArea).toEqual(12.35);
    });

    it('should calculate `totalArea` for annotations with groupType = `areaAnnotation`', () => {
      const annotations = [{ type: TYPE.circle, area: 12.347, groupType: GROUP_TYPE.areaAnnotation }] as Annotation[];
      const result = annotationQuantityProcessor.getQuantities(annotations);
      expect(result.totalArea).toEqual(12.35);
    });

    it('should not return area for point group', () => {
      const result = annotationQuantityProcessor.getQuantities([
        { type: TYPE.circle, groupType: GROUP_TYPE.pointGroup, area: 23 },
      ] as Annotation[]);
      expect(result.totalArea).toBe(0);
    });

    it('countedLength should only include of counted lines', () => {
      const annotations = [
        { type: TYPE.line, length: 1, counted: true },
        { type: TYPE.line, length: 10, counted: null },
        { type: TYPE.line, length: 100, counted: false },
        { type: TYPE.line, length: 1000, counted: true },
        { type: TYPE.line, length: 10000, counted: undefined },
        { type: TYPE.line, length: 100000 },
      ] as Annotation[];
      const result = annotationQuantityProcessor.getQuantities(annotations);
      expect(result.countedLength).toEqual(1001);
    });

    it('assign first segment length for isometric drawing', () => {
      const annotations = [
        { type: TYPE.line, length: 1, counted: true },
        { type: TYPE.line, length: 10, counted: null, isIsometric: true, groupType: 'connectedLine' },
      ] as Annotation[];
      const result = annotationQuantityProcessor.getQuantities(annotations);
      expect(result.countedLength).toEqual(1);
    });

    it('assign length from annotation group in case of Isometric drawing', () => {
      const annotations = [
        { type: TYPE.line, length: 1, counted: true },
        {
          type: TYPE.line,
          length: 10,
          counted: null,
          isIsometric: true,
          groupType: 'connectedLine',
          totalIsoLength: 100,
        },
      ] as Annotation[];

      const result = annotationQuantityProcessor.getQuantities(annotations);
      expect(result.totalLength).toEqual(100);
      expect(result.countedLength).toEqual(100);
    });

    it('should return 0 if annotations is not defined', () => {
      const result = annotationQuantityProcessor.getQuantities(undefined);
      expect(result).toEqual({
        totalCount: 0,
        countedCount: 0,
        totalSegments: 0,
        countedSegments: 0,
        totalLength: 0,
        countedLength: 0,
        totalArea: 0,
      });
    });

    describe('adder', () => {
      it('countedLength should include adder of circles', () => {
        const annotations = [
          { groupType: GROUP_TYPE.connectedLine, type: TYPE.line, length: 1, counted: true },
          { groupType: GROUP_TYPE.connectedLine, type: TYPE.circle, adder: 1000, counted: true },
          { groupType: GROUP_TYPE.connectedLine, type: TYPE.line, length: 1, counted: true },
        ] as Annotation[];
        const result = annotationQuantityProcessor.getQuantities(annotations);
        expect(result.countedLength).toEqual(1002);
      });

      it('countedLength should not include any length from circles without adder', () => {
        const annotations = [
          { groupType: GROUP_TYPE.connectedLine, type: TYPE.line, length: 1, counted: true },
          { groupType: GROUP_TYPE.connectedLine, type: TYPE.circle, counted: true },
          { groupType: GROUP_TYPE.connectedLine, type: TYPE.line, length: 1, counted: true },
        ] as Annotation[];
        const result = annotationQuantityProcessor.getQuantities(annotations);
        expect(result.countedLength).toEqual(2);
      });
    });

    describe('elevation', () => {
      it('countedLength should include changes in elevations between circles', () => {
        const annotations = [
          { type: TYPE.circle, elevation: 0 }, // 4.2
          { type: TYPE.line, elevation: 0, length: 1 },
          { type: TYPE.circle, elevation: 4.2 }, // 4.2
          { type: TYPE.line, elevation: 4.2, length: 1 },
          { type: TYPE.circle, elevation: 10.2 }, // 6
          { type: TYPE.line, elevation: 10.2, length: 1 },
          { type: TYPE.circle, elevation: -1 }, // 11.2
          { type: TYPE.line, elevation: -1, length: 1 },
          { type: TYPE.circle, elevation: -1 }, // no change
          { type: TYPE.line, elevation: -1, length: 1 },
          { type: TYPE.circle, elevation: 0 }, // 1
          { type: TYPE.line, elevation: 0, length: 1 },
          { type: TYPE.circle, elevation: 0 }, // 1
        ].map((annotation, i) => ({
          ...annotation,
          groupType: GROUP_TYPE.connectedLine,
          counted: true,
          ordinal: i + 1,
        })) as Annotation[];

        const result = annotationQuantityProcessor.getQuantities(annotations);

        expect(result.countedLength).toEqual(28.4);
      });

      it('countedLength should not include any length for circles without elevation values', () => {
        const annotations = [
          { groupType: GROUP_TYPE.connectedLine, counted: true, type: TYPE.line, length: 1 },
          { groupType: GROUP_TYPE.connectedLine, counted: true, type: TYPE.circle, length: 42, elevation: undefined },
          { groupType: GROUP_TYPE.connectedLine, counted: true, type: TYPE.line, length: 1 },
          { groupType: GROUP_TYPE.connectedLine, counted: true, type: TYPE.circle, length: 43 },
        ] as Annotation[];
        const result = annotationQuantityProcessor.getQuantities(annotations);
        expect(result.countedLength).toEqual(2);
      });
    });
  });

  describe('areQuantitiesEqual()', () => {
    it('should return true if all quantities are equal', () => {
      const qty = {
        totalCount: 1,
        countedCount: 2,
        totalSegments: 3,
        countedSegments: 4,
        totalLength: 5,
        countedLength: 6,
        totalArea: 7,
      };

      const result = annotationQuantityProcessor.areQuantitiesEqual(qty, { ...qty });

      expect(result).toBe(true);
    });

    [
      'totalCount',
      'countedCount',
      'totalSegments',
      'countedSegments',
      'totalLength',
      'countedLength',
      'totalArea',
    ].forEach((propName) => {
      it(`should return false if ${propName} is different`, () => {
        const qty = {
          totalCount: 1,
          countedCount: 2,
          totalSegments: 3,
          countedSegments: 4,
          totalLength: 5,
          countedLength: 6,
          totalArea: 7,
        };

        const result = annotationQuantityProcessor.areQuantitiesEqual(qty, { ...qty, [propName]: 8 });

        expect(result).toBe(false);
      });
    });
  });
});
