import { TestBed } from '@angular/core/testing';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { Annotation } from 'libs/shared/annotations/model/src/lib/annotation.model';
import { AnnotationQuantityProcessor } from './annotation-quantity.processor';
import { AnnotationsConstants } from './config/annotation-constants';
const { TYPE, GROUP_TYPE } = AnnotationsConstants;

describe('AnnotationQuantityProcessor', () => {
  let annotationQuantityProcessor: AnnotationQuantityProcessor;

  beforeEach(() => {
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
        adderCounts: [],
      };
      spyOn(annotationQuantityProcessor, 'getQuantities').and.returnValue(mockQuantities);
      const annotations = [] as Annotation[];
      const group = { annotations } as AnnotationGroup;

      const result = annotationQuantityProcessor.getGroupQuantities(group);

      expect(annotationQuantityProcessor.getQuantities).toHaveBeenCalledWith(annotations, group);
      expect(result).toBe(mockQuantities);
    });
  });

  describe('getQuantities()', () => {
    it(`Should only add an annotation to the countedLength if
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

    it(`Should not add an annotation to the countedLength if groupType equals connectedLine but type doesnt end in line
      length > 0
      groupType is not equal to pointGroup
      counted is true`, () => {
      const groupCount = annotationQuantityProcessor.getQuantities([
        { groupType: GROUP_TYPE.connectedLine, type: 'testline', length: 100, counted: true },
        { groupType: GROUP_TYPE.connectedLine, type: TYPE.circle, length: 1, counted: true },
      ] as Annotation[]);

      expect(groupCount.countedLength).toEqual(100);
    });

    it('countedCount should include every counted circle', () => {
      const annotations = [
        { type: TYPE.circle, counted: true },
        { type: TYPE.circle, counted: true },
      ] as Annotation[];
      const result = annotationQuantityProcessor.getQuantities(annotations);
      expect(result.countedCount).toEqual(2);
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
        { type: TYPE.line, length: 10, counted: null, isIsometric: true, groupType: 'connectedLine' },

      ] as Annotation[];

      const annotationGroup = { annotations, isoLength: 100 } as AnnotationGroup;
      const result = annotationQuantityProcessor.getQuantities(annotations, annotationGroup);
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
        adderCounts: [],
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
});
