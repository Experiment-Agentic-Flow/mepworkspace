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

  // describe('getCurrentLineItemQuantity', () => {
  //   describe('if currentAnnotation is linked to an estimate line item', () => {
  //     it('should return the quantity for the current count based item', () => {
  //       storeState = {
  //         annotations: {
  //           ...storeState.annotations,
  //           currentAnnotation: <AnnotationGroup>{
  //             estimateLineItemId: 'takeoff-id',
  //             measureType: 'count',
  //             annotations: [<Annotation>{ type: 'circle' }, <Annotation>{ type: 'circle' }],
  //           },
  //         },
  //       };
  //       const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
  //       expect(result).toEqual(2);
  //     });

  //     it('should return the quantity for the current length based item only if counted is true', () => {
  //       storeState = {
  //         annotations: {
  //           ...storeState.annotations,
  //           currentAnnotation: <AnnotationGroup>{
  //             estimateLineItemId: 'takeoff-id',
  //             measureType: 'length',
  //             annotations: [
  //               <Annotation>{ type: 'line', length: 1, counted: true },
  //               <Annotation>{ type: 'line', length: 10, counted: null },
  //               <Annotation>{ type: 'line', length: 100, counted: false },
  //               <Annotation>{ type: 'line', length: 1000, counted: true },
  //               <Annotation>{ type: 'line', length: 10000, counted: undefined },
  //               <Annotation>{ type: 'line', length: 100000 },
  //             ],
  //           },
  //         },
  //       };
  //       const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
  //       expect(result).toEqual(1001);
  //     });

  //     it('should return undefined if currentAnnotation.annotations is not defined', () => {
  //       storeState = {
  //         annotations: {
  //           ...storeState.annotations,
  //           currentAnnotation: {
  //             estimateLineItemId: 'takeoff-id',
  //             measureType: 'length',
  //             annotations: undefined,
  //           },
  //         },
  //       };
  //       const result = annotationsQuery.getCurrentLineItemQuantity(storeState);

  //       expect(result).toBeUndefined();
  //     });

  //     it('should return the quantity for the current count based item', () => {
  //       storeState = {
  //         annotations: {
  //           ...storeState.annotations,
  //           currentAnnotation: <AnnotationGroup>{
  //             estimateLineItemId: 'takeoff-id',
  //             measureType: 'count',
  //             annotations: [<Annotation>{ type: 'circle' }, <Annotation>{ type: 'circle' }],
  //           },
  //         },
  //       };
  //       const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
  //       expect(result).toEqual(2);
  //     });
  //   });

  //   describe('if currentAnnotation is length based with adder values', () => {
  //     it('should add any adder values to the length', () => {
  //       storeState = {
  //         annotations: {
  //           ...storeState.annotations,
  //           currentAnnotation: <AnnotationGroup>{
  //             estimateLineItemId: 'takeoff-id',
  //             measureType: 'length',
  //             annotations: [
  //               <Annotation>{ type: 'line', length: 1, counted: true },
  //               <Annotation>{ type: 'circle', adder: 1000, counted: true },
  //               <Annotation>{ type: 'line', length: 1, counted: true },
  //             ],
  //           },
  //         },
  //       };
  //       const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
  //       expect(result).toEqual(1002);
  //     });

  //     it('should not add any length for circles without adder values', () => {
  //       storeState = {
  //         annotations: {
  //           ...storeState.annotations,
  //           currentAnnotation: <AnnotationGroup>{
  //             estimateLineItemId: 'takeoff-id',
  //             measureType: 'length',
  //             annotations: [
  //               <Annotation>{ type: 'line', length: 1, counted: true },
  //               <Annotation>{ type: 'circle', counted: true },
  //               <Annotation>{ type: 'line', length: 1, counted: true },
  //             ],
  //           },
  //         },
  //       };
  //       const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
  //       expect(result).toEqual(2);
  //     });
  //   });

  //   describe('if currentAnnotation is length based with elevation values', () => {
  //     it('should determine changes in elevations between circles and add those values to the length', () => {
  //       storeState = {
  //         annotations: {
  //           ...storeState.annotations,
  //           currentAnnotation: <AnnotationGroup>{
  //             estimateLineItemId: 'takeoff-id',
  //             measureType: 'length',
  //             annotations: [
  //               <Annotation>{ type: 'line', length: 1, counted: true },
  //               <Annotation>{ type: 'circle', elevation: 4.2 }, // 4.2
  //               <Annotation>{ type: 'line', length: 1, counted: true },
  //               <Annotation>{ type: 'circle', elevation: 10.2 }, // 6
  //               <Annotation>{ type: 'line', length: 1, counted: true },
  //               <Annotation>{ type: 'circle', elevation: -1 }, // 11.2
  //               <Annotation>{ type: 'line', length: 1, counted: true },
  //               <Annotation>{ type: 'circle', elevation: -1 }, // no change
  //               <Annotation>{ type: 'line', length: 1, counted: true },
  //               <Annotation>{ type: 'circle', elevation: 0 }, // 1
  //               <Annotation>{ type: 'line', length: 1, counted: true },
  //             ],
  //           },
  //         },
  //       };
  //       const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
  //       expect(result).toEqual(28.4);
  //     });

  //     it('should not add any length for circles without elevation values', () => {
  //       storeState = {
  //         annotations: {
  //           ...storeState.annotations,
  //           currentAnnotation: <AnnotationGroup>{
  //             estimateLineItemId: 'takeoff-id',
  //             measureType: 'length',
  //             annotations: [
  //               <Annotation>{ type: 'line', length: 1, counted: true },
  //               <Annotation>{ type: 'circle', length: 42, elevation: undefined },
  //               <Annotation>{ type: 'line', length: 1, counted: true },
  //               <Annotation>{ type: 'circle', length: 43 },
  //             ],
  //           },
  //         },
  //       };
  //       const result = annotationsQuery.getCurrentLineItemQuantity(storeState);
  //       expect(result).toEqual(2);
  //     });
  //   });
  // });

  // describe('getAnnotationLength', () => {
  //   it('should return selected annotation length', () => {
  //     storeState = {
  //       annotations: {
  //         ...storeState.annotations,
  //         selectedAnnotationGroupId: 'id-2',
  //         annotationGroups: <AnnotationGroup[]>[
  //           {
  //             id: 'id-1',
  //             annotations: [
  //               <Annotation>{
  //                 type: AnnotationsConstants.TYPE.line,
  //                 length: 10,
  //                 groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
  //                 counted: true,
  //               },
  //               <Annotation>{
  //                 type: AnnotationsConstants.TYPE.line,
  //                 length: 15,
  //                 groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine,
  //                 counted: true,
  //               },
  //             ],
  //           },
  //           {
  //             id: 'id-2',
  //             annotations: [
  //               <Annotation>{
  //                 type: AnnotationsConstants.TYPE.line,
  //                 length: 10,
  //                 groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
  //                 counted: true,
  //               },
  //               <Annotation>{
  //                 type: AnnotationsConstants.TYPE.line,
  //                 length: 15,
  //                 groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
  //                 counted: true,
  //               },
  //             ],
  //           },
  //         ],
  //       },
  //     };

  //     const result = annotationsQuery.getAnnotationLength(storeState);
  //     expect(result).toEqual(25);
  //   });
  // });
});
