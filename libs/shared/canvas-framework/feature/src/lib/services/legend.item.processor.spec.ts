import { TestBed } from '@angular/core/testing';
import { Annotation } from '@hcworkspace/shared/annotations/model';
import AnnotationsHelper from '../../../../util/test/annotations/annotations-helper.spec';
import { LegendItemProcessor } from './legend.item.processor';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/annotations/util';

describe('LegendItemProcessor', () => {
  let legendItemProcessor: LegendItemProcessor;
  let annotationQuantity: AnnotationQuantityProcessor;
  const LEGEND_ITEM_TYPES = { count: 'pointGroup', length: 'connectedLine' };

  beforeEach(() => {
    annotationQuantity = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantity);
    (annotationQuantity.getQuantities as jasmine.Spy).and.returnValue({ totalLength: 1, totalCount: 1, countedCount: 0 });
    spyOn(fabric, 'Circle').and.callFake(function () {
      this.toSVG = () => '';
    } as any);
    spyOn(fabric, 'Line').and.callFake(function () {
      this.toSVG = () => '';
    } as any);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantity },
      ],
    });

    legendItemProcessor = TestBed.inject(LegendItemProcessor);
    annotationQuantity = TestBed.inject(AnnotationQuantityProcessor);
  });

  describe('generateLegendItems', () => {
    describe('no generated items', () => {
      it('should not generateLegendItems because of no annotations in group', () => {
        const annotationGroups = [];
        annotationGroups.push([]);

        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);
        expect(legendItems.length).toEqual(0);
      });

      it('should not generateLegendItems because of no quantity', () => {
        const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(5, 'group-id', {
          length: undefined,
        });
        (annotationQuantity.getQuantities as jasmine.Spy).and.returnValue(<any>{ totalLength: 0 });

        const annotationGroups = [annotations];
        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(legendItems.length).toEqual(0);
      });

      it('should not generateLegendItems because of no group type', () => {
        const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(5, 'group-id');
        annotations.forEach((x) => (x.groupType = undefined));

        const annotationGroups = [annotations];
        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(legendItems.length).toEqual(0);
      });

      it('should not generateLegendItems because of invalid group type', () => {
        const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(5, 'group-id');
        annotations.forEach((x) => (x.groupType = 'unknown_group_type') || (x.groupType = ''));

        (annotationQuantity.getQuantities as jasmine.Spy).and.returnValue({ totalLength: 0, totalCount: 0, countedCount: 0 });

        const annotationGroups = [annotations];
        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(legendItems.length).toEqual(0);
      });
    });

    describe('groupType = connectedLine', () => {
      it('should generateLegendItems for a connected line', () => {
        const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(5, 'group-id');

        const annotationGroups = [annotations];
        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);
        (annotationQuantity.getQuantities as jasmine.Spy).and.returnValue({ totalLength: 1, totalCount: 1, countedCount: 1 });

        expect(legendItems.length).toEqual(annotationQuantity.getQuantities(annotationGroups[0]).totalLength);
        expect(legendItems[0].type.key).toEqual(LEGEND_ITEM_TYPES.length);
      });

    });

    describe('groupType = pointGroup', () => {
      it('should generateLegendItems', () => {
        const annotations = AnnotationsHelper.generateAnnotationObjects.circles(5, {
          groupType: 'pointGroup',
          counted: true,
        });
        (annotationQuantity.getQuantities as jasmine.Spy).and.returnValue({ totalLength: 1, totalCount: 1, countedCount: 1 });

        const annotationGroups = [annotations];
        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);

        expect(legendItems.length).toEqual(annotationQuantity.getQuantities(annotationGroups[0]).totalCount);
        expect(legendItems[0].type.key).toEqual(LEGEND_ITEM_TYPES.count);
      });
    });

    describe('groupType = searchResults', () => {
      it('should generateLegendItems', () => {
        const annotations = AnnotationsHelper.generateAnnotationObjects.circles(5, {
          groupType: 'searchResults',
          counted: true,
        });

        (annotationQuantity.getQuantities as jasmine.Spy).and.returnValue({ totalLength: 1, totalCount: 1, countedCount: 1 });
        const annotationGroups = [annotations];
        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);
        

       expect(legendItems.length).toEqual(annotationQuantity.getQuantities(annotationGroups[0]).countedCount);
        expect(legendItems[0].type.key).toEqual(LEGEND_ITEM_TYPES.count);
      });
    });

    it('should generateLegendItems for all groupTypes of annotations', () => {
      const annotationGroups = [
        AnnotationsHelper.generateAnnotationObjects.circles(5, { groupType: 'pointGroup', counted: true }),
        AnnotationsHelper.generateAnnotationObjects.circles(5, { groupType: 'searchResults', counted: true }),
        AnnotationsHelper.generateAnnotationObjects.connectedLine(5, 'group-id'),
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

        const annotationGroups = [annotations];
        const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);
        expect(legendItems.length).toEqual(1);

        expect(fabric.Circle).toHaveBeenCalled();
        const fabricCircleStyle = (fabric.Circle as any as jasmine.Spy).calls.mostRecent().args[0];
        expect(fabricCircleStyle.radius).toEqual(MAX_RADIUS);
      });

      it(`should generateLegendItems from annotations with strokeWidth > max strokeWidth (${MAX_STROKE_WIDTH})`, () => {
        const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(5, 'group-id', {
          strokeWidth: 50,
        });

        const annotationGroups = [annotations];
        legendItemProcessor.generateLegendItems(annotationGroups);

        expect(fabric.Line).toHaveBeenCalled();
        const fabricLineStyle = (fabric.Line as any as jasmine.Spy).calls.mostRecent().args[1];
        expect(fabricLineStyle.strokeWidth).toEqual(MAX_STROKE_WIDTH);
      });

      it(`should build lines with length = ${LINE_LENGTH}`, () => {
        const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(2);

        legendItemProcessor.generateLegendItems([annotations]);

        expect(fabric.Line).toHaveBeenCalled();
        const fabricLineCoords = (fabric.Line as any as jasmine.Spy).calls.mostRecent().args[0];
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
            const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'group-id', {
              [testCase.prop]: testCase.value,
            });

            const annotationGroups = [annotations];
            const legendItems = legendItemProcessor.generateLegendItems(annotationGroups);

            const styleItemCircle = legendItems[0].style.find((x) => x.type === 'circle');
            expect(styleItemCircle.style[testCase.prop]).toEqual(testCase.value);
          });
        }

        if (!testCase.expectedForLine) {
          it(`should NOT contain ${testCase.prop} for lines`, () => {
            const annotations = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'group-id', {
              [testCase.prop]: testCase.value,
            });

            const annotationGroups = [annotations];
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
        }) as Annotation[];
        annotations[0].baseFill = 'red';
        annotations[1].baseFill = 'blue';
        annotations[2].baseFill = 'pink';
        annotations[3].baseFill = 'pink';
        annotations[4].baseFill = 'blue';

        const result = legendItemProcessor.generateLegendItems([annotations]);

        expect(result[0].style[0].style.fill).toEqual('pink');
      });
    });

    describe('description', () => {
      let annotations: Annotation[];
      beforeEach(() => {
        annotations = AnnotationsHelper.generateAnnotationObjects.circles(5, {
          groupType: 'pointGroup',
          counted: true,
        });
      });

      it('should split a long description', () => {
        annotations.forEach((x) => {
          x.description =
            "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s.";
        });

        const result = legendItemProcessor.generateLegendItems([annotations]);

        expect(result[0].description).toEqual([
          'Lorem Ipsum is simply dummy text of the printing and typesetting industry. ',
          "Lorem Ipsum has been the industry's standard dummy text ever since the ",
          '1500s. ',
        ]);
      });

      it('should not split a short description', () => {
        annotations.forEach((x) => {
          x.description = 'Lorem Ipsum';
        });

        const result = legendItemProcessor.generateLegendItems([annotations]);

        expect(result[0].description).toEqual(['Lorem Ipsum']);
      });

      it('should split a long uppercase description', () => {
        annotations.forEach((x) => {
          x.description =
            'CONTRARY TO POPULAR BELIEF, LOREM IPSUM IS NOT SIMPLY RANDOM TEXT. IT HAS ROOTS IN A PIECE OF CLASSICAL LATIN LITERATURE FROM 45 BC, MAKING IT OVER 2000 YEARS OLD.';
        });

        const result = legendItemProcessor.generateLegendItems([annotations]);

        expect(result[0].description).toEqual([
          'CONTRARY TO POPULAR BELIEF, LOREM IPSUM IS NOT SIMPLY ',
          'RANDOM TEXT. IT HAS ROOTS IN A PIECE OF CLASSICAL LATIN ',
          'LITERATURE FROM 45 BC, MAKING IT OVER 2000 YEARS OLD. ',
        ]);
      });
    });
  });
});
