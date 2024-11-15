import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import AnnotationsHelper from 'libs/shared/estimating/graphical-takeoff/data-access/test/annotations/annotations-helper.spec';
import { LegendAnnotationProcessor } from './legend.annotation.processor';

describe('LegendAnnotationProcessor', () => {
  let legendAnnotationProcessor: LegendAnnotationProcessor;

  beforeEach(() => {
    legendAnnotationProcessor = TestBed.inject(LegendAnnotationProcessor);
  });

  describe('groupAnnotations', () => {
    [undefined, []].forEach((value) => {
      it('should not group for no annotations', () => {
        const groupedAnnotations = legendAnnotationProcessor.groupAnnotations(value);
        expect(groupedAnnotations).toEqual([]);
      });
    });

    it('should retain annotations that are visible, counted/uncounted, linked/unlinked and have supported group type', () => {
      const objWithoutGroupId = {} as UngroupedAnnotation;
      const objWithoutGroupType = { groupId: 'group1' } as UngroupedAnnotation;
      const unlinkedObj = { groupId: 'group1', groupType: AnnotationGroupType.lengthTakeoff } as UngroupedAnnotation;
      const linkedUncountedObj = {
        groupId: 'group1',
        groupType: AnnotationGroupType.lengthTakeoff,
        takeoffId: 'test',
        counted: false,
      } as UngroupedAnnotation;
      const linkedCountedHiddenObj = {
        groupId: 'group1',
        groupType: AnnotationGroupType.lengthTakeoff,
        takeoffId: 'test',
        counted: true,
        hidden: true,
      } as UngroupedAnnotation;
      const linkedCountedVisibleObj = {
        groupId: 'group1',
        groupType: AnnotationGroupType.lengthTakeoff,
        takeoffId: 'test',
        counted: true,
        hidden: false,
      } as UngroupedAnnotation;

      const annotations = [
        objWithoutGroupId,
        objWithoutGroupType,
        unlinkedObj,
        linkedUncountedObj,
        linkedCountedHiddenObj,
        linkedCountedVisibleObj,
      ];
      const groupedAnnotations = legendAnnotationProcessor.groupAnnotations(annotations);

      expect(groupedAnnotations).toEqual([[unlinkedObj, linkedUncountedObj, linkedCountedVisibleObj]]);
    });

    it('should group annotations by groupType and userName', () => {
      const annotations = AnnotationsHelper.generateAnnotations(4, 'line', AnnotationGroupType.lengthTakeoff);
      annotations[0].groupId = 'group2';
      annotations[1].groupId = 'group2';

      const groups = [
        [annotations[0], annotations[1]],
        [annotations[2], annotations[3]],
      ];

      const groupedAnnotations = legendAnnotationProcessor.groupAnnotations(annotations);

      for (let i = 0; i < groups.length; i++) {
        const group = groups[i];
        const annGroup = groupedAnnotations[i];

        expect(group.length).toEqual(annGroup.length);

        for (let j = 0; j < group.length; j++) {
          expect(group[j]).toEqual(annGroup[j]);
        }
      }
    });
  });
});
