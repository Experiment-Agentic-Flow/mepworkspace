import { TestBed } from '@angular/core/testing';
import { ManualCountTakeoffAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import { LegendItemProcessor } from './legend.item.processor';

describe('LegendItemProcessor', () => {
  let legendItemProcessor: LegendItemProcessor;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  const LEGEND_ITEM_TYPES = { count: 'pointGroup', length: 'connectedLine' };

  beforeEach(() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantityProcessor);
    (annotationQuantityProcessor.getIndividualGroupQuantities as jest.Mock).mockReturnValue({
      countedLength: 1,
      countedCount: 10,
    });

    jest.spyOn(fabric, 'Circle').mockImplementation(function () {
      this.toSVG = () => '';
    } as any);
    jest.spyOn(fabric, 'Line').mockImplementation(function () {
      this.toSVG = () => '';
    } as any);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
      ],
    });

    legendItemProcessor = TestBed.inject(LegendItemProcessor);
  });

  describe('generateLegendItems', () => {
    describe('no generated items', () => {
      it('should not generateLegendItems because of no annotations in group', () => {
        const annotationGroups = [
          {
            id: 'group-1',
            annotations: [],
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
          },
        ];

        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);
        expect(legendItems.length).toEqual(0);
      });

      it('should not generateLegendItems because of no quantity', () => {
        const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(5, {
          groupId: 'group-id',
          extension: { length: undefined },
        });
        (annotationQuantityProcessor.getIndividualGroupQuantities as jest.Mock).mockReturnValue(<any>{
          countedLength: 0,
        });

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
          },
        ];
        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(legendItems.length).toEqual(0);
      });

      it('should not generateLegendItems because of no group type', () => {
        const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(5, { groupId: 'group-id' });
        annotations.forEach((x) => (x.groupType = undefined));

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
          },
        ];
        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(legendItems.length).toEqual(0);
      });

      it('should not generateLegendItems because of invalid group type', () => {
        const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(5, {
          groupId: 'group-id',
        });
        annotations.forEach((x) => (x.groupType = ''));

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
          },
        ];
        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(legendItems.length).toEqual(0);
      });
    });

    describe('groupType = connectedLine', () => {
      it('should generateLegendItems for a connected line', () => {
        (annotationQuantityProcessor.getIndividualGroupQuantities as jest.Mock).mockReturnValue({
          countedLength: 10,
          totalCount: 100,
          countedCount: 20,
        });
        const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(5, {
          groupId: 'group-id',
        });

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
          },
        ];
        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(legendItems[0].quantity).toEqual(10);
        expect(legendItems[0].type.key).toEqual(LEGEND_ITEM_TYPES.length);
      });
    });

    describe('groupType = pointGroup', () => {
      it('should generateLegendItems', () => {
        (annotationQuantityProcessor.getIndividualGroupQuantities as jest.Mock).mockReturnValue({
          countedLength: 50,
          countedCount: 100,
        });
        const annotations = AnnotationsHelper.generateAnnotationObjects.circles(5, {
          groupType: 'pointGroup',
          counted: true,
        });

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
          },
        ];
        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(legendItems[0].quantity).toEqual(100);
        expect(legendItems[0].type.key).toEqual(LEGEND_ITEM_TYPES.count);
      });
    });

    describe('groupType = searchResults', () => {
      it('should generateLegendItems', () => {
        (annotationQuantityProcessor.getIndividualGroupQuantities as jest.Mock).mockReturnValue({
          countedLength: 10,
          countedCount: 5,
        });

        const annotations = AnnotationsHelper.generateAnnotationObjects.circles(5, {
          groupType: 'searchResults',
          counted: true,
        });

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
          },
        ];
        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(legendItems[0].quantity).toEqual(5);
        expect(legendItems[0].type.key).toEqual(LEGEND_ITEM_TYPES.count);
      });
    });

    it('should generateLegendItems for all groupTypes of annotations', () => {
      const annotationGroups = [
        {
          id: 'group-1',
          annotations: AnnotationsHelper.generateAnnotationObjects.circles(5, {
            groupType: 'pointGroup',
            counted: true,
          }),
          drawingId: 'drawing-1',
          estimateLineItemId: 'item-1',
          estimateId: 'estimate-1',
          order: 0,
          user: { id: 'user-1', name: 'Test User' },
        },
        {
          id: 'group-2',
          annotations: AnnotationsHelper.generateAnnotationObjects.circles(5, {
            groupType: 'searchResults',
            counted: true,
          }),
          drawingId: 'drawing-1',
          estimateLineItemId: 'item-2',
          estimateId: 'estimate-1',
          order: 1,
          user: { id: 'user-1', name: 'Test User' },
        },
        {
          id: 'group-3',
          annotations: AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(5, {
            groupId: 'group-id',
          }),
          drawingId: 'drawing-1',
          estimateLineItemId: 'item-3',
          estimateId: 'estimate-1',
          order: 2,
          user: { id: 'user-1', name: 'Test User' },
        },
      ];

      const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);

      expect(legendItems.length).toEqual(3);
    });

    describe('buildLegendItem', () => {
      const MAX_RADIUS = 12;
      const MAX_STROKE_WIDTH = 12;
      const LINE_LENGTH = 75;

      it(`should generateLegendItems from annotations with radius > max radius (${MAX_RADIUS})`, () => {
        const annotations = AnnotationsHelper.generateAnnotationObjects.circles(5, {
          radius: 50,
          groupType: 'searchResults',
          counted: true,
        });

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
          },
        ];
        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);
        expect(legendItems.length).toEqual(1);

        expect(fabric.Circle).toHaveBeenCalled();
        const fabricCircleStyle = (fabric.Circle as any as jest.Mock).mock.calls[
          (fabric.Circle as any as jest.Mock).mock.calls.length - 1
        ][0];
        expect(fabricCircleStyle.radius).toEqual(MAX_RADIUS);
      });

      it(`should generateLegendItems from annotations with strokeWidth > max strokeWidth (${MAX_STROKE_WIDTH})`, () => {
        const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(5, {
          groupId: 'group-id',
          extension: { strokeWidth: 50 },
        });

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
          },
        ];
        legendItemProcessor.generateLegendItems(annotationGroups);

        expect(fabric.Line).toHaveBeenCalled();
        const fabricLineStyle = (fabric.Line as any as jest.Mock).mock.calls[
          (fabric.Line as any as jest.Mock).mock.calls.length - 1
        ][1];
        expect(fabricLineStyle.strokeWidth).toEqual(MAX_STROKE_WIDTH);
      });

      it(`should build lines with length = ${LINE_LENGTH}`, () => {
        const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2);

        legendItemProcessor.generateLegendItems([
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
          },
        ]);

        expect(fabric.Line).toHaveBeenCalled();
        const fabricLineCoords = (fabric.Line as any as jest.Mock).mock.calls[
          (fabric.Line as any as jest.Mock).mock.calls.length - 1
        ][0];
        expect(fabricLineCoords).toEqual([0, 0, LINE_LENGTH, 0]);
      });
    });

    describe('style', () => {
      [
        { prop: 'circleStyle', value: 'test-circle-style', expectedForCircle: true, expectedForLine: false },
        { prop: 'symbolPointId', value: 'test-symbolPointId', expectedForCircle: true, expectedForLine: false },
        { prop: 'angle', value: 270, expectedForCircle: true, expectedForLine: false },
        { prop: 'flipX', value: true, expectedForCircle: true, expectedForLine: false },
        { prop: 'flipY', value: true, expectedForCircle: true, expectedForLine: false },
      ].forEach((testCase) => {
        if (testCase.expectedForCircle) {
          it(`should contain ${testCase.prop} for circles`, () => {
            const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
              groupId: 'group-id',
              extension: { [testCase.prop]: testCase.value },
            });

            const annotationGroups = [
              {
                id: 'group-1',
                annotations,
                drawingId: 'drawing-1',
                estimateLineItemId: 'item-1',
                estimateId: 'estimate-1',
                order: 0,
                user: { id: 'user-1', name: 'Test User' },
              },
            ];
            const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);

            const styleItemCircle = legendItems[0].style.find((x) => x.type === 'circle');
            expect(styleItemCircle.style[testCase.prop]).toEqual(testCase.value);
          });
        }

        if (!testCase.expectedForLine) {
          it(`should NOT contain ${testCase.prop} for lines`, () => {
            const annotations = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
              groupId: 'group-id',
              extension: { [testCase.prop]: testCase.value },
            });

            const annotationGroups = [
              {
                id: 'group-1',
                annotations,
                drawingId: 'drawing-1',
                estimateLineItemId: 'item-1',
                estimateId: 'estimate-1',
                order: 0,
                user: { id: 'user-1', name: 'Test User' },
              },
            ];
            const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);

            const styleItemCircle = legendItems[0].style.find((x) => x.type === 'line');
            expect(styleItemCircle.style[testCase.prop]).not.toBeDefined();
          });
        }
      });

      it('should use majority style if inconsistent across group', () => {
        const annotations = AnnotationsHelper.generateAnnotationObjects.circles(5, {
          groupType: 'pointGroup',
          counted: true,
        }) as UngroupedAnnotation<ManualCountTakeoffAnnotation>[];
        annotations[0].baseFill = 'red';
        annotations[1].baseFill = 'blue';
        annotations[2].baseFill = 'pink';
        annotations[3].baseFill = 'pink';
        annotations[4].baseFill = 'blue';

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
          },
        ];
        const result = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(result[0].style[0].style.fill).toEqual('pink');
      });

      it('should use style unlinked annotations as transparent', () => {
        (annotationObjectInfo.isLinked as jest.Mock).mockReturnValue(false);

        const annotations = AnnotationsHelper.generateAnnotationObjects.circles(1, {
          groupType: 'pointGroup',
          counted: true,
        }) as UngroupedAnnotation<ManualCountTakeoffAnnotation>[];

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
          },
        ];
        const result = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(result[0].style[0].style.opacity).toEqual(0.4);
      });

      it('should use style linked annotations as opaque', () => {
        (annotationObjectInfo.isLinked as jest.Mock).mockReturnValue(true);

        const annotations = AnnotationsHelper.generateAnnotationObjects.circles(1, {
          groupType: 'pointGroup',
          counted: true,
        }) as UngroupedAnnotation<ManualCountTakeoffAnnotation>[];

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
          },
        ];
        const result = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(result[0].style[0].style.opacity).toEqual(1);
      });
    });

    describe('description', () => {
      let annotations: UngroupedAnnotation[];
      beforeEach(() => {
        annotations = AnnotationsHelper.generateAnnotationObjects.circles(5, {
          groupType: 'pointGroup',
          counted: true,
        });
      });

      it('should split a long description', () => {
        (annotationObjectInfo.isLinked as jest.Mock).mockReturnValue(true);

        annotations.forEach((x) => {
          x.description =
            "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s.";
        });

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
            description:
              "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s.",
          },
        ];
        const result = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(result[0].description).toEqual([
          'Lorem Ipsum is simply dummy text of the printing and typesetting industry. ',
          "Lorem Ipsum has been the industry's standard dummy text ever since the ",
          '1500s. ',
        ]);
      });

      it('should not split a short description', () => {
        (annotationObjectInfo.isLinked as jest.Mock).mockReturnValue(true);

        annotations.forEach((x) => {
          x.description = 'Lorem Ipsum';
        });

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
            description: 'Lorem Ipsum',
          },
        ];
        const result = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(result[0].description).toEqual(['Lorem Ipsum']);
      });

      it('should split a long uppercase description', () => {
        (annotationObjectInfo.isLinked as jest.Mock).mockReturnValue(true);

        annotations.forEach((x) => {
          x.description =
            'CONTRARY TO POPULAR BELIEF, LOREM IPSUM IS NOT SIMPLY RANDOM TEXT. IT HAS ROOTS IN A PIECE OF CLASSICAL LATIN LITERATURE FROM 45 BC, MAKING IT OVER 2000 YEARS OLD.';
        });

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
            description:
              'CONTRARY TO POPULAR BELIEF, LOREM IPSUM IS NOT SIMPLY RANDOM TEXT. IT HAS ROOTS IN A PIECE OF CLASSICAL LATIN LITERATURE FROM 45 BC, MAKING IT OVER 2000 YEARS OLD.',
          },
        ];
        const result = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(result[0].description).toEqual([
          'CONTRARY TO POPULAR BELIEF, LOREM IPSUM IS NOT SIMPLY ',
          'RANDOM TEXT. IT HAS ROOTS IN A PIECE OF CLASSICAL LATIN ',
          'LITERATURE FROM 45 BC, MAKING IT OVER 2000 YEARS OLD. ',
        ]);
      });

      it('should use annotation description if available', () => {
        annotations.forEach((x) => {
          x.description = 'Accubid item description';
          x.customDescription = '';
        });

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
            description: 'Accubid item description',
            customDescription: '',
          },
        ];
        const result = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(result[0].description).toEqual(['Accubid item description']);
      });

      it('should use custom description if annotation description not available', () => {
        annotations.forEach((x) => {
          x.description = '';
          x.customDescription = 'User annotation description';
        });

        const annotationGroups = [
          {
            id: 'group-1',
            annotations,
            drawingId: 'drawing-1',
            estimateLineItemId: 'item-1',
            estimateId: 'estimate-1',
            order: 0,
            user: { id: 'user-1', name: 'Test User' },
            description: '',
            customDescription: 'User annotation description',
          },
        ];
        const result = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(result[0].description).toEqual(['User annotation description']);
      });
    });
  });
});
