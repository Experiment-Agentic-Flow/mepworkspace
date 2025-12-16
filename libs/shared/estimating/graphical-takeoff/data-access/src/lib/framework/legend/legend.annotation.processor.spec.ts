import { TestBed } from '@angular/core/testing';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { LegendAnnotationProcessor } from './legend.annotation.processor';

describe('LegendAnnotationProcessor', () => {
  let legendAnnotationProcessor: LegendAnnotationProcessor;

  beforeEach(() => {
    legendAnnotationProcessor = TestBed.inject(LegendAnnotationProcessor);
  });

  describe('filterValidAnnotationGroups', () => {
    [undefined, []].forEach((value) => {
      it('should return empty array for no annotation groups', () => {
        const filteredGroups = legendAnnotationProcessor.filterValidAnnotationGroups(value);
        expect(filteredGroups).toEqual([]);
      });
    });

    it('should filter out groups with empty annotations array', () => {
      const annotationGroups: AnnotationGroup[] = [
        {
          id: 'group-1',
          annotations: [],
          drawingId: 'drawing-1',
          estimateLineItemId: 'item-1',
          estimateId: 'estimate-1',
          order: 0,
        } as AnnotationGroup,
      ];

      const filteredGroups = legendAnnotationProcessor.filterValidAnnotationGroups(annotationGroups);
      expect(filteredGroups).toEqual([]);
    });

    it('should filter out groups without supported group types', () => {
      const annotationGroups: AnnotationGroup[] = [
        {
          id: 'group-1',
          annotations: [{ groupType: 'unsupportedType', hidden: false } as any],
          drawingId: 'drawing-1',
          estimateLineItemId: 'item-1',
          estimateId: 'estimate-1',
          order: 0,
        } as AnnotationGroup,
      ];

      const filteredGroups = legendAnnotationProcessor.filterValidAnnotationGroups(annotationGroups);
      expect(filteredGroups).toEqual([]);
    });

    it('should filter out groups where all annotations are hidden', () => {
      const annotationGroups: AnnotationGroup[] = [
        {
          id: 'group-1',
          annotations: [
            { groupType: AnnotationGroupType.lengthTakeoff, hidden: true } as any,
            { groupType: AnnotationGroupType.lengthTakeoff, hidden: true } as any,
          ],
          drawingId: 'drawing-1',
          estimateLineItemId: 'item-1',
          estimateId: 'estimate-1',
          order: 0,
        } as AnnotationGroup,
      ];

      const filteredGroups = legendAnnotationProcessor.filterValidAnnotationGroups(annotationGroups);
      expect(filteredGroups).toEqual([]);
    });

    it('should retain groups with supported group types and at least one visible annotation', () => {
      const lengthTakeoffGroup: AnnotationGroup = {
        id: 'group-1',
        annotations: [
          { groupType: AnnotationGroupType.lengthTakeoff, hidden: false } as any,
          { groupType: AnnotationGroupType.lengthTakeoff, hidden: true } as any,
        ],
        drawingId: 'drawing-1',
        estimateLineItemId: 'item-1',
        estimateId: 'estimate-1',
        order: 0,
      } as AnnotationGroup;

      const manualCountGroup: AnnotationGroup = {
        id: 'group-2',
        annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, hidden: false } as any],
        drawingId: 'drawing-1',
        estimateLineItemId: 'item-2',
        estimateId: 'estimate-1',
        order: 1,
      } as AnnotationGroup;

      const autoCountGroup: AnnotationGroup = {
        id: 'group-3',
        annotations: [{ groupType: AnnotationGroupType.autoCountTakeoff, hidden: false } as any],
        drawingId: 'drawing-1',
        estimateLineItemId: 'item-3',
        estimateId: 'estimate-1',
        order: 2,
      } as AnnotationGroup;

      const annotationGroups = [lengthTakeoffGroup, manualCountGroup, autoCountGroup];

      const filteredGroups = legendAnnotationProcessor.filterValidAnnotationGroups(annotationGroups);

      expect(filteredGroups).toEqual([lengthTakeoffGroup, manualCountGroup, autoCountGroup]);
    });

    it('should filter mixed valid and invalid groups', () => {
      const validGroup: AnnotationGroup = {
        id: 'group-1',
        annotations: [{ groupType: AnnotationGroupType.lengthTakeoff, hidden: false } as any],
        drawingId: 'drawing-1',
        estimateLineItemId: 'item-1',
        estimateId: 'estimate-1',
        order: 0,
      } as AnnotationGroup;

      const invalidGroupType: AnnotationGroup = {
        id: 'group-2',
        annotations: [{ groupType: 'unsupportedType', hidden: false } as any],
        drawingId: 'drawing-1',
        estimateLineItemId: 'item-2',
        estimateId: 'estimate-1',
        order: 1,
      } as AnnotationGroup;

      const allHiddenGroup: AnnotationGroup = {
        id: 'group-3',
        annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, hidden: true } as any],
        drawingId: 'drawing-1',
        estimateLineItemId: 'item-3',
        estimateId: 'estimate-1',
        order: 2,
      } as AnnotationGroup;

      const annotationGroups = [validGroup, invalidGroupType, allHiddenGroup];

      const filteredGroups = legendAnnotationProcessor.filterValidAnnotationGroups(annotationGroups);

      expect(filteredGroups).toEqual([validGroup]);
    });
  });
});
