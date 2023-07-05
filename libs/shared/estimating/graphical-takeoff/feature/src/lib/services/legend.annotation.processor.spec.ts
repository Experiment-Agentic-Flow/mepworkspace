import { TestBed } from '@angular/core/testing';
import { UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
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

    it('should group both counted and uncounted annotations', () => {
      const annotations = [
        {},
        { groupId: 'group1' },
        { groupId: 'group1', groupType: 'connectedLine' },
        { groupId: 'group1', groupType: 'connectedLine', takeoffId: 'test', counted: false },
        { groupId: 'group1', groupType: 'connectedLine', takeoffId: 'test', counted: true, hidden: true },
        { groupId: 'group1', groupType: 'connectedLine', takeoffId: 'test', counted: true, hidden: false },
      ] as UngroupedAnnotation[];
      const groups = [[annotations[3], annotations[5]]];

      const groupedAnnotations = legendAnnotationProcessor.groupAnnotations(annotations);
      expect(groupedAnnotations).toEqual(groups);
    });

    it('should group annotations by takeoffId, groupType and userName', () => {
      const annotations = AnnotationsHelper.generateAnnotations(4, 'line', 'connectedLine');
      annotations[0].takeoffId = 'test2';
      annotations[1].takeoffId = 'test2';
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
