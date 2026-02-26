import { TestBed } from '@angular/core/testing';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  DrawingCount,
  MultiDrawingLink,
} from '@hcworkspace/shared/estimating/annotations/model';
import { MockService } from 'ng-mocks';
import { AnnotationQuantityProcessor } from './annotation-quantity.processor';
import { AnnotationObjectInfo } from './canvas/annotation.object.info';

describe('AnnotationQuantityProcessor', () => {
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;

  beforeEach(() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);

    TestBed.configureTestingModule({
      providers: [{ provide: AnnotationObjectInfo, useValue: annotationObjectInfo }],
    });

    annotationQuantityProcessor = TestBed.inject(AnnotationQuantityProcessor);
  });

  describe('getMeasurementQuantities', () => {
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
      jest.spyOn(annotationQuantityProcessor, 'getIndividualGroupQuantities').mockReturnValue(mockQuantities);
      const group = { annotations: [] } as AnnotationGroup;

      const result = annotationQuantityProcessor.getMeasurementQuantities(group);

      expect(annotationQuantityProcessor.getIndividualGroupQuantities).toHaveBeenCalledWith(group);
      expect(result).toBe(mockQuantities);
    });

    it('should return quantities of multi page run group', () => {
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

      const multiDrawingLink = { allCounts: allCounts, linkRevisionId: 'linkId' } as MultiDrawingLink;
      jest.spyOn(annotationObjectInfo, 'getValidMultiDrawingLink').mockReturnValue(multiDrawingLink);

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
        ],
      } as AnnotationGroup;

      let result = annotationQuantityProcessor.getMeasurementQuantities(annotationGroup1);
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
        ],
      } as AnnotationGroup;

      result = annotationQuantityProcessor.getMeasurementQuantities(annotationGroup2);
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
        ],
      } as AnnotationGroup;

      result = annotationQuantityProcessor.getMeasurementQuantities(annotationGroup3);
      expect(result).toEqual(expectedResult);
    });

    it('should contains quantities of currentRun annotations for multi page group', () => {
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

      const multiDrawingLink = { allCounts: allCounts, linkRevisionId: 'linkId' } as MultiDrawingLink;

      jest.spyOn(annotationObjectInfo, 'getValidMultiDrawingLink').mockReturnValue(multiDrawingLink);

      const annotationGroup = {
        multiPageId: 'multiPageId',
        annotations: [
          { id: 'id1', groupId: 'gr1' },
          { id: 'id2', groupId: 'gr1' },
          {
            id: 'id3',
            groupId: 'gr1',
            multiDrawingLink,
          },
        ],
      } as AnnotationGroup;

      jest.spyOn(annotationQuantityProcessor, 'getIndividualGroupQuantities').mockReturnValue({
        totalCount: 5,
        countedCount: 4,
        totalSegments: 7,
        countedSegments: 6,
        totalLength: 25,
        countedLength: 21,
        totalArea: 0,
      });

      const result = annotationQuantityProcessor.getMeasurementQuantities(annotationGroup);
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
      jest.spyOn(annotationObjectInfo, 'getValidMultiDrawingLink').mockReturnValue(undefined);
      const annotationGroup = {
        multiPageId: 'multiPageId',
        annotations: [
          { id: 'id1', groupId: 'gr1' },
          { id: 'id2', groupId: 'gr1' },
          { id: 'id3', groupId: 'gr1' },
        ],
      } as AnnotationGroup;

      jest.spyOn(annotationQuantityProcessor, 'getIndividualGroupQuantities').mockReturnValue({
        totalCount: 5,
        countedCount: 4,
        totalSegments: 7,
        countedSegments: 6,
        totalLength: 25,
        countedLength: 21,
        totalArea: 0,
      });

      const result = annotationQuantityProcessor.getMeasurementQuantities(annotationGroup);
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

  describe('getIndividualGroupQuantities()', () => {
    it(`should only add an annotation to the countedLength if
      length > 0
      groupType is not equal to pointGroup
      counted is true`, () => {
      const groupCount = annotationQuantityProcessor.getIndividualGroupQuantities({
        annotations: [
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, length: -1, counted: true },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, length: 1, counted: true },
          { groupType: AnnotationGroupType.manualCountTakeoff, type: AnnotationType.circle, length: 10, counted: true },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, length: 100, counted: false },
          { groupType: 'test' as AnnotationGroupType, type: AnnotationType.line, length: 1000, counted: null },
          { groupType: 'test' as AnnotationGroupType, type: AnnotationType.line, length: 10000 },
        ],
      } as AnnotationGroup);

      expect(groupCount.countedLength).toEqual(1);
    });

    it(`should not add an annotation to the countedLength if groupType equals connectedLine but type doesnt end in line
      length > 0
      groupType is not equal to pointGroup
      counted is true`, () => {
      const groupCount = annotationQuantityProcessor.getIndividualGroupQuantities({
        annotations: [
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, length: 100, counted: true },
          { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, length: 1, counted: true },
        ],
      } as AnnotationGroup);

      expect(groupCount.countedLength).toEqual(100);
    });

    it('should not return length for search results', () => {
      const result = annotationQuantityProcessor.getIndividualGroupQuantities({
        annotations: [
          { groupType: AnnotationGroupType.autoCountTakeoff, type: AnnotationType.circle, length: 3, counted: true },
          { groupType: AnnotationGroupType.autoCountTakeoff, type: AnnotationType.circle, length: 4, counted: true },
        ],
      } as AnnotationGroup);
      expect(result.countedLength).toBe(0);
      expect(result.totalLength).toBe(0);
    });

    it('countedCount should include every counted circle', () => {
      const result = annotationQuantityProcessor.getIndividualGroupQuantities({
        annotations: [
          { type: AnnotationType.circle, counted: true },
          { type: AnnotationType.circle, counted: true },
        ],
      } as AnnotationGroup);
      expect(result.countedCount).toEqual(2);
    });

    it('countedLength should have only 2 decimals', () => {
      const result = annotationQuantityProcessor.getIndividualGroupQuantities({
        annotations: [
          { type: AnnotationType.line, length: 10.12, counted: true },
          { type: AnnotationType.line, length: 12.222, counted: true },
        ],
      } as AnnotationGroup);
      expect(result.countedLength).toEqual(22.34);
    });

    it('totalArea should have only 2 decimals', () => {
      const result = annotationQuantityProcessor.getIndividualGroupQuantities({
        annotations: [{ type: AnnotationType.polygon, area: 12.345, groupType: AnnotationGroupType.areaTakeoff }],
      } as AnnotationGroup);
      expect(result.totalArea).toEqual(12.35);
    });

    it('should calculate `totalArea` for annotations with groupType = `areaAnnotation`', () => {
      const result = annotationQuantityProcessor.getIndividualGroupQuantities({
        annotations: [{ type: AnnotationType.polygon, area: 12.347, groupType: AnnotationGroupType.areaTakeoff }],
      } as AnnotationGroup);
      expect(result.totalArea).toEqual(12.35);
    });

    it('should not return area for point group', () => {
      const result = annotationQuantityProcessor.getIndividualGroupQuantities({
        annotations: [{ type: AnnotationType.circle, groupType: AnnotationGroupType.manualCountTakeoff, area: 23 }],
      } as AnnotationGroup);
      expect(result.totalArea).toBe(0);
    });

    it('countedLength should only include of counted lines', () => {
      const result = annotationQuantityProcessor.getIndividualGroupQuantities({
        annotations: [
          { type: AnnotationType.line, length: 1, counted: true },
          { type: AnnotationType.line, length: 10, counted: null },
          { type: AnnotationType.line, length: 100, counted: false },
          { type: AnnotationType.line, length: 1000, counted: true },
          { type: AnnotationType.line, length: 10000, counted: undefined },
          { type: AnnotationType.line, length: 100000 },
        ],
      } as AnnotationGroup);
      expect(result.countedLength).toEqual(1001);
    });

    it('assign first segment length for isometric drawing', () => {
      const result = annotationQuantityProcessor.getIndividualGroupQuantities({
        annotations: [
          { type: AnnotationType.line, length: 1, counted: true },
          {
            type: AnnotationType.line,
            length: 10,
            counted: null,
            isIsometric: true,
            groupType: AnnotationGroupType.lengthTakeoff,
          },
        ],
      } as AnnotationGroup);
      expect(result.countedLength).toEqual(1);
    });

    it('assign length from annotation group in case of Isometric drawing', () => {
      const result = annotationQuantityProcessor.getIndividualGroupQuantities({
        totalIsoLength: 100,
        annotations: [
          { type: AnnotationType.line, length: 1, counted: true },
          {
            type: AnnotationType.line,
            length: 10,
            counted: null,
            isIsometric: true,
            groupType: AnnotationGroupType.lengthTakeoff,
          },
        ],
      } as AnnotationGroup);
      expect(result.totalLength).toEqual(100);
      expect(result.countedLength).toEqual(100);
    });

    it('should return 0 if annotations is not defined', () => {
      const result = annotationQuantityProcessor.getIndividualGroupQuantities({ annotations: undefined } as any);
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

    it('should calculate totalArea and totalLength for area annotations', () => {
      const result = annotationQuantityProcessor.getIndividualGroupQuantities({
        annotations: [
          {
            type: AnnotationType.polygon,
            area: 20,
            length: 15,
            groupType: AnnotationGroupType.areaTakeoff,
          },
        ],
      } as AnnotationGroup);
      expect(result.totalArea).toEqual(20);
      expect(result.totalLength).toEqual(15);
    });

    it('should calculate totalLength and countedLength for dimension annotations', () => {
      const result = annotationQuantityProcessor.getIndividualGroupQuantities({
        annotations: [
          {
            type: AnnotationType.line,
            length: 15,
            groupType: AnnotationGroupType.dimension,
          },
        ],
      } as AnnotationGroup);
      expect(result.totalLength).toEqual(15);
      expect(result.countedLength).toEqual(15);
    });

    it('should calculate totalLength and countedLength for rectangle annotations', () => {
      const result = annotationQuantityProcessor.getIndividualGroupQuantities({
        annotations: [
          {
            type: AnnotationType.rectangle,
            length: 40,
            groupType: AnnotationGroupType.rectangle,
          },
        ],
      } as AnnotationGroup);
      expect(result.totalLength).toEqual(40);
      expect(result.countedLength).toEqual(40);
    });

    describe('adder', () => {
      it('countedLength should include adder of circles', () => {
        const result = annotationQuantityProcessor.getIndividualGroupQuantities({
          annotations: [
            { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, length: 1, counted: true },
            { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, adder: 1000, counted: true },
            { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, length: 1, counted: true },
          ],
        } as AnnotationGroup);
        expect(result.countedLength).toEqual(1002);
      });

      it('countedLength should not include any length from circles without adder', () => {
        const result = annotationQuantityProcessor.getIndividualGroupQuantities({
          annotations: [
            { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, length: 1, counted: true },
            { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle, counted: true },
            { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line, length: 1, counted: true },
          ],
        } as AnnotationGroup);
        expect(result.countedLength).toEqual(2);
      });
    });

    describe('elevation', () => {
      it('countedLength should include changes in elevations between circles', () => {
        const result = annotationQuantityProcessor.getIndividualGroupQuantities({
          annotations: [
            { type: AnnotationType.circle as const, elevation: 0 }, // 4.2
            { type: AnnotationType.line as const, elevation: 0, length: 1 },
            { type: AnnotationType.circle as const, elevation: 4.2, counted: false }, // 4.2
            { type: AnnotationType.line as const, elevation: 4.2, length: 1 },
            { type: AnnotationType.circle as const, elevation: 10.2, counted: false }, // 6
            { type: AnnotationType.line as const, elevation: 10.2, length: 1 },
            { type: AnnotationType.circle as const, elevation: -1 }, // 11.2
            { type: AnnotationType.line as const, elevation: -1, length: 1 },
            { type: AnnotationType.circle as const, elevation: -1 }, // no change
            { type: AnnotationType.line as const, elevation: -1, length: 1 },
            { type: AnnotationType.circle as const, elevation: 0 }, // 1
            { type: AnnotationType.line as const, elevation: 0, length: 1 },
            { type: AnnotationType.circle as const, elevation: 0 }, // 1
          ].map((annotation, i) => ({
            ...annotation,
            groupType: AnnotationGroupType.lengthTakeoff,
            counted: 'counted' in annotation ? annotation.counted : true,
            ordinal: i + 1,
          })),
        } as AnnotationGroup);

        expect(result.countedLength).toEqual(28.4);
      });

      it('countedLength should not include any length for circles without elevation values', () => {
        const result = annotationQuantityProcessor.getIndividualGroupQuantities({
          annotations: [
            { groupType: AnnotationGroupType.lengthTakeoff, counted: true, type: AnnotationType.line, length: 1 },
            {
              groupType: AnnotationGroupType.lengthTakeoff,
              counted: true,
              type: AnnotationType.circle,
              length: 42,
              elevation: undefined,
            },
            { groupType: AnnotationGroupType.lengthTakeoff, counted: true, type: AnnotationType.line, length: 1 },
            { groupType: AnnotationGroupType.lengthTakeoff, counted: true, type: AnnotationType.circle, length: 43 },
          ],
        } as AnnotationGroup);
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
