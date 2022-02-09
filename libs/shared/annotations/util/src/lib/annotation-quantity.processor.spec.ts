import { Annotation } from 'libs/shared/annotations/model/src/lib/annotation.model';
import { AnnotationQuantityProcessor } from './annotation-quantity.processor';

describe('AnnotationQuantityProcessor', () => {
  let annotationQuantityProcessor: AnnotationQuantityProcessor;

  describe('getQuantities()', () => {
    it(`Should only add an annotation to the countedLength if
      length > 0
      groupType is not equal to pointGroup
      counted is true`, () => {
      const groupCount = annotationQuantityProcessor.getQuantities([
        { groupType: 'connectedLine', type: 'testline', length: -1, counted: true },
        { groupType: 'connectedLine', type: 'testline', length: 1, counted: true },
        { groupType: 'pointGroup', type: 'testline', length: 10, counted: true },
        { groupType: 'connectedLine', type: 'testline', length: 100, counted: false },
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
        { groupType: 'connectedLine', type: 'testline', length: 100, counted: true },
        { groupType: 'connectedLine', type: 'circle', length: 1, counted: true },
      ] as Annotation[]);

      expect(groupCount.countedLength).toEqual(100);
    });
  });
});
