import { TestBed } from '@angular/core/testing';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, Legend, SORT_DIRECTION } from '@hcworkspace/shared/estimating/drawings/model';
import {
  FABRIC_LEGEND_GROUP_ID,
  FABRIC_LEGEND_ID,
  FabricLegend,
  MiscFabricGroupType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { LegendAnnotationProcessor } from './legend.annotation.processor';
import { LegendItem, LegendItemProcessor } from './legend.item.processor';
import { LEGEND_CONSTANTS, LegendProcessor } from './legend.processor';

describe('LegendProcessor', () => {
  let drawingsFacade: DrawingsFacade;
  let legendAnnotationProcessor: LegendAnnotationProcessor;
  let legendItemProcessor: LegendItemProcessor;
  let legendProcessor: LegendProcessor;
  let imageService: ImageService;

  beforeEach(() => {
    drawingsFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacade);

    legendAnnotationProcessor = MockService(LegendAnnotationProcessor);
    spyOnAllFunctions(legendAnnotationProcessor);

    legendItemProcessor = MockService(LegendItemProcessor);
    spyOnAllFunctions(legendItemProcessor);

    imageService = MockService(ImageService);
    spyOnAllFunctions(imageService);
    jest.spyOn(imageService, 'loadImage').mockResolvedValue({ width: 100, height: 200 } as any);

    jest.spyOn(console, 'error');

    jest.spyOn(fabric, 'loadSVGFromString').mockImplementation((svgString, callback) => {
      callback([], {});
    });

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
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: LegendAnnotationProcessor, useValue: legendAnnotationProcessor },
        { provide: LegendItemProcessor, useValue: legendItemProcessor },
        { provide: ImageService, useValue: imageService },
      ],
    });

    legendProcessor = TestBed.inject(LegendProcessor);
  });

  let annotationGroups: AnnotationGroup[] = [];
  let activeDrawing: Drawing;
  let mepCanvas: fabric.MepCanvas;
  let getBackgroundCanvasTopLeft: () => { left: number; top: number };

  beforeEach(() => {
    annotationGroups = [{} as AnnotationGroup];

    activeDrawing = {
      id: 'drawingId',
      scale: {
        drawingUoM: {
          abbreviation: 'cm',
        },
      },
      legend: {
        active: true,
      },
    } as Drawing;

    jest.spyOn(drawingsFacade, 'saveLegend').mockImplementation((drawingId, legend) => {
      if (drawingId === activeDrawing.id) {
        activeDrawing = { ...activeDrawing, legend };
      }
    });

    mepCanvas = {
      add: jest.fn() as any,
      getObjects: jest.fn().mockReturnValue([]) as any,
      requestRenderAll: jest.fn() as any,
    } as fabric.MepCanvas;

    getBackgroundCanvasTopLeft = () => ({ left: 5, top: 7 });
  });

  describe('generateActiveLegendOnCanvas', () => {
    describe('if legend is active', () => {
      beforeEach(() => {
        jest.spyOn(legendProcessor, 'isLegendActive').mockReturnValue(true);
      });

      it('should not generate if there is no active drawing given', async () => {
        activeDrawing = null;
        const result = await legendProcessor.generateActiveLegendOnCanvas(activeDrawing, annotationGroups, null);

        expect(result).toBeFalsy();
        expect(legendAnnotationProcessor.filterValidAnnotationGroups).not.toHaveBeenCalled();
      });

      it('should not generate if there is no given active drawing does not have an id', async () => {
        activeDrawing = {} as Drawing;
        const result = await legendProcessor.generateActiveLegendOnCanvas(activeDrawing, annotationGroups, null);

        expect(result).toBeFalsy();
        expect(legendAnnotationProcessor.filterValidAnnotationGroups).not.toHaveBeenCalled();
      });

      it('should not generate if annotations are not given', async () => {
        annotationGroups = null;
        const result = await legendProcessor.generateActiveLegendOnCanvas(activeDrawing, annotationGroups, null);

        expect(result).toBeFalsy();
        expect(legendAnnotationProcessor.filterValidAnnotationGroups).not.toHaveBeenCalled();
      });

      it('should not generate if there are no active annotations given', async () => {
        annotationGroups = [];
        await legendProcessor.generateActiveLegendOnCanvas(activeDrawing, annotationGroups, null);

        expect(legendAnnotationProcessor.filterValidAnnotationGroups).not.toHaveBeenCalled();
      });

      describe('happy', () => {
        let legendObject: FabricLegend;

        beforeEach(() => {
          activeDrawing.legend = {
            active: true,
            position: { top: 370, left: 800, angle: 0, scaleX: 1, scaleY: 1 },
            sortItem: { property: 'quantity', direction: SORT_DIRECTION.Ascending },
          };

          const groups: AnnotationGroup[] = [
            { annotations: [{}, {}, {}] } as AnnotationGroup,
            { annotations: [{}, {}] } as AnnotationGroup,
          ];
          (legendAnnotationProcessor.filterValidAnnotationGroups as jest.Mock).mockImplementation(() => groups);

          const items: LegendItem[] = [
            {
              estimator: 'Z.B.',
              quantity: 4,
              type: { key: 'pointGroup', value: 'Count' },
              description: ['First item, first description row', 'first item, second description row'],
              showQuantity: false,
              svgShapes: [
                {
                  svg: '<g><test>first item circle</test></g>',
                  svgType: 'circle',
                },
              ],
              style: [],
            },
            {
              estimator: 'A.D.',
              quantity: 77.68,
              type: { key: 'connectedLine', value: 'Length' },
              description: [],
              showQuantity: true,
              svgShapes: [
                {
                  svg: '<g><test>second item line</test></g>',
                  svgType: 'line',
                },
                {
                  svg: '<g><test>second item circle</test></g>',
                  svgType: 'circle',
                },
              ],
              style: [],
            },
            {
              estimator: 'A.D.',
              quantity: 77.68,
              type: { key: '', value: 'Test' },
              description: [],
              showQuantity: true,
              svgShapes: [
                {
                  svg: '<g><test>third item line</test></g>',
                  svgType: 'line',
                },
                {
                  svg: '<g><test>third item circle</test></g>',
                  svgType: 'circle',
                },
              ],
              style: [],
            },
          ];
          (legendItemProcessor.generateLegendItems as jest.Mock).mockImplementation(() => items);

          const legendItemObjects = [
            {
              type: 'text',
              left: 21.51,
              top: 12.36,
              width: 43.02,
              height: 20.34,
              text: 'Style',
              id: '_1',
            },
            {
              type: 'text',
              left: 161.5,
              top: 12.36,
              width: 73,
              height: 20.34,
              text: 'Quantity',
              id: 'sortLegendQuantity_2',
            },
            {
              type: 'text',
              left: 299.51,
              top: 12.36,
              width: 99.02,
              height: 20.34,
              text: 'Description',
              id: 'sortLegendDescription_3',
            },
            {
              type: 'text',
              left: 395.34,
              top: 12.36,
              width: 40.68,
              height: 20.34,
              text: 'Type',
              id: 'sortLegendType_4',
            },
            {
              type: 'text',
              left: 541.51,
              top: 12.36,
              width: 83.02,
              height: 20.34,
              text: 'Estimator',
              id: 'sortLegendEstimator_5',
            },
            {
              type: 'text',
              left: 130.01,
              top: 56.36,
              width: 10.01,
              height: 20.34,
              text: '4',
              id: 'quantityItem_2',
            },
            {
              type: 'text',
              left: 369.52,
              top: 56.36,
              width: 239.04,
              height: 20.34,
              text: 'First item, first description row',
              id: 'descriptionItem_3',
            },
            {
              type: 'text',
              left: 381.05,
              top: 96.36,
              width: 262.1,
              height: 20.34,
              text: 'first item, second description row',
              id: 'descriptionItem_3',
            },
            {
              type: 'text',
              left: 419.53,
              top: 56.36,
              width: 89.06,
              height: 20.34,
              text: 'pointGroup',
              id: 'typeItem_4',
            },
            {
              type: 'text',
              left: 516.5,
              top: 56.36,
              width: 33,
              height: 20.34,
              text: 'Z.B.',
              id: 'estimatorItem_5',
            },
            {
              type: 'text',
              left: 155.02,
              top: 136.36,
              width: 60.04,
              height: 20.34,
              text: '77.68m',
              id: 'quantityItem_2',
            },
            {
              type: 'text',
              left: 433.55,
              top: 136.36,
              width: 117.1,
              height: 20.34,
              text: 'connectedLine',
              id: 'typeItem_4',
            },
            {
              type: 'text',
              left: 517.5,
              top: 136.36,
              width: 35.01,
              height: 20.34,
              text: 'A.D.',
              id: 'estimatorItem_5',
            },
            {
              type: 'rect',
              left: 350,
              top: 165,
              width: 700,
              height: 20,
            },
          ] as any as (fabric.Object & Annotation)[];
          (fabric.loadSVGFromString as jest.Mock).mockImplementation((svgString, callback) => {
            callback(legendItemObjects, {});
          });

          legendObject = {
            set(props) {
              Object.assign(this, props);
              return this;
            },
            setCoords: jest.fn() as any,
          } as FabricLegend;
          jest.spyOn(fabric.util, 'groupSVGElements').mockImplementation((elements, options) => legendObject);
        });

        it('should generate on canvas if given one', async () => {
          // ACT
          const canvas = {
            add: jest.fn(),
            getObjects: jest.fn().mockReturnValue([]),
            requestRenderAll: jest.fn(),
          } as any as fabric.MepCanvas;
          await legendProcessor.generateActiveLegendOnCanvas(activeDrawing, annotationGroups, canvas);

          // ASSERT
          const legendSvgString = (fabric.loadSVGFromString as jest.Mock).mock.calls[
            (fabric.loadSVGFromString as jest.Mock).mock.calls.length - 1
          ][0];
          const trimmedLegendSvgString = legendSvgString
            .split('\n')
            .map((x) => x.trim())
            .join('');
          const svgStart = `<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' preserveAspectRatio='xMinYMin'><title>Legend</title>`;
          const svgHeader = `<g x='0' font-family='Helvetica, Arial, sans-serif' font-size='18px' font-weight='bold' text-anchor='start'><text  id='_1'  x='0' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.style</text><text  id='sortLegendQuantity_2'  x='125' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.quantity</text><text  id='sortLegendDescription_3'  x='250' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.description</text><text  id='sortLegendType_4'  x='375' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.type</text><text  id='sortLegendEstimator_5'  x='500' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.estimator</text></g>`;
          const svgRow1 = `<g x="0" y="35" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(15, 55)"><test>first item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>4</text><g x="250" dy="1.5em"><text id="descriptionItem_3" x="250" y="35" text-anchor="start">First item, first description row</text><text id="descriptionItem_3" x="250" y="75" text-anchor="start">first item, second description row</text></g><text id="typeItem_4" x="375" dy='1.5em'>Count</text><text id="estimatorItem_5" x="500" dy='1.5em'>Z.B.</text></g>`;
          const svgRow2 = `<g x="0" y="115" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 135)"><test>second item line</test></g><g transform="translate(15, 135)"><test>second item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>77.68m</text><text id="typeItem_4" x="375" dy='1.5em'>Length</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
          const svgRow3 = `<g x="0" y="155" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 175)"><test>third item line</test></g><g transform="translate(15, 175)"><test>third item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>77.68m</text><text id="typeItem_4" x="375" dy='1.5em'>Test</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
          const svgEnd = `<rect x='0' width='700' fill-opacity='0'  height='20' y='195'></rect></svg>`;
          const expectedSvgString = svgStart + svgHeader + svgRow1 + svgRow2 + svgRow3 + svgEnd;
          expectStringToEqual(trimmedLegendSvgString, expectedSvgString, 40);

          // verify shiftColumnsByMaxDescription
          const svgElements = (fabric.util.groupSVGElements as jest.Mock).mock.calls[
            (fabric.util.groupSVGElements as jest.Mock).mock.calls.length - 1
          ][0] as any[];
          const partialExpectedSvgElements = [
            { id: '_1', left: 21.51 },
            { id: 'sortLegendQuantity_2', left: 161.5 },
            { id: 'sortLegendDescription_3', left: 299.51 },
            { id: 'sortLegendType_4', left: 587.44 },
            { id: 'sortLegendEstimator_5', left: 733.61 },
            { id: 'quantityItem_2', left: 130.01 },
            { id: 'descriptionItem_3', left: 369.52 },
            { id: 'typeItem_4', left: 611.63 },
            { id: 'estimatorItem_5', left: 708.6 },
            { id: 'quantityItem_2', left: 130.01 },
            { id: 'typeItem_4', left: 611.63 },
            { id: 'estimatorItem_5', left: 708.6 },
          ];
          partialExpectedSvgElements.forEach((expected) => {
            const actual = svgElements.find((x) => x.id === expected.id);
            expect(actual.left).toBeCloseTo(expected.left);
          });

          expect(canvas.add).toHaveBeenCalledWith(legendObject);
          expect(legendObject.id).toEqual(FABRIC_LEGEND_ID);
          expect(legendObject.groupId).toEqual(FABRIC_LEGEND_GROUP_ID);
          expect(legendObject.groupType).toEqual(MiscFabricGroupType.legend);
          expect(legendObject.selectable).toEqual(true);
          expect(legendObject.hidden).toEqual(false);
          expect(legendObject.counted).toEqual(true);
          expect(legendObject.subTargetCheck).toEqual(true);
          expect(legendObject.left).toEqual(800);
          expect(legendObject.top).toEqual(370);
          expect(legendObject.angle).toEqual(0);
          expect(legendObject.scaleX).toEqual(1);
          expect(legendObject.scaleY).toEqual(1);
          expect(legendObject.lockUniScaling).toEqual(true);
          expect(legendObject.lockScalingFlip).toEqual(true);

          expect(drawingsFacade.saveLegend).not.toHaveBeenCalled();
        });

        it('should return legend object if not given a canvas', async () => {
          // ACT
          const result = await legendProcessor.generateActiveLegendOnCanvas(activeDrawing, annotationGroups, null);

          // ASSERT
          expect(result).toBe(legendObject);

          const legendSvgString = (fabric.loadSVGFromString as jest.Mock).mock.calls[
            (fabric.loadSVGFromString as jest.Mock).mock.calls.length - 1
          ][0];
          const trimmedLegendSvgString = legendSvgString
            .split('\n')
            .map((x) => x.trim())
            .join('');
          const svgStart = `<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' preserveAspectRatio='xMinYMin'><title>Legend</title>`;
          const svgHeader = `<g x='0' font-family='Helvetica, Arial, sans-serif' font-size='18px' font-weight='bold' text-anchor='start'><text  id='_1'  x='0' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.style</text><text  id='sortLegendQuantity_2'  x='125' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.quantity</text><text  id='sortLegendDescription_3'  x='250' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.description</text><text  id='sortLegendType_4'  x='375' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.type</text><text  id='sortLegendEstimator_5'  x='500' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.estimator</text></g>`;
          const svgRow1 = `<g x="0" y="35" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(15, 55)"><test>first item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>4</text><g x="250" dy="1.5em"><text id="descriptionItem_3" x="250" y="35" text-anchor="start">First item, first description row</text><text id="descriptionItem_3" x="250" y="75" text-anchor="start">first item, second description row</text></g><text id="typeItem_4" x="375" dy='1.5em'>Count</text><text id="estimatorItem_5" x="500" dy='1.5em'>Z.B.</text></g>`;
          const svgRow2 = `<g x="0" y="115" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 135)"><test>second item line</test></g><g transform="translate(15, 135)"><test>second item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>77.68m</text><text id="typeItem_4" x="375" dy='1.5em'>Length</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
          const svgRow3 = `<g x="0" y="155" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 175)"><test>third item line</test></g><g transform="translate(15, 175)"><test>third item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>77.68m</text><text id="typeItem_4" x="375" dy='1.5em'>Test</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
          const svgEnd = `<rect x='0' width='700' fill-opacity='0'  height='20' y='195'></rect></svg>`;
          const expectedSvgString = svgStart + svgHeader + svgRow1 + svgRow2 + svgRow3 + svgEnd;
          expectStringToEqual(trimmedLegendSvgString, expectedSvgString, 40);

          // verify shiftColumnsByMaxDescription
          const svgElements = (fabric.util.groupSVGElements as jest.Mock).mock.calls[
            (fabric.util.groupSVGElements as jest.Mock).mock.calls.length - 1
          ][0] as any[];
          const partialExpectedSvgElements = [
            { id: '_1', left: 21.51 },
            { id: 'sortLegendQuantity_2', left: 161.5 },
            { id: 'sortLegendDescription_3', left: 299.51 },
            { id: 'sortLegendType_4', left: 587.44 },
            { id: 'sortLegendEstimator_5', left: 733.61 },
            { id: 'quantityItem_2', left: 130.01 },
            { id: 'descriptionItem_3', left: 369.52 },
            { id: 'typeItem_4', left: 611.63 },
            { id: 'estimatorItem_5', left: 708.6 },
            { id: 'quantityItem_2', left: 130.01 },
            { id: 'typeItem_4', left: 611.63 },
            { id: 'estimatorItem_5', left: 708.6 },
          ];
          partialExpectedSvgElements.forEach((expected) => {
            const actual = svgElements.find((x) => x.id === expected.id);
            expect(actual.left).toBeCloseTo(expected.left);
          });

          expect(legendObject.id).toEqual(FABRIC_LEGEND_ID);
          expect(legendObject.groupId).toEqual(FABRIC_LEGEND_GROUP_ID);
          expect(legendObject.groupType).toEqual(MiscFabricGroupType.legend);
          expect(legendObject.selectable).toEqual(true);
          expect(legendObject.hidden).toEqual(false);
          expect(legendObject.counted).toEqual(true);
          expect(legendObject.subTargetCheck).toEqual(true);
          expect(legendObject.left).toEqual(800);
          expect(legendObject.top).toEqual(370);
          expect(legendObject.angle).toEqual(0);
          expect(legendObject.scaleX).toEqual(1);
          expect(legendObject.scaleY).toEqual(1);
          expect(legendObject.lockUniScaling).toEqual(true);
          expect(legendObject.lockScalingFlip).toEqual(true);

          expect(drawingsFacade.saveLegend).not.toHaveBeenCalled();
        });
      });
    });

    describe('if legend is NOT active', () => {
      beforeEach(() => {
        jest.spyOn(legendProcessor, 'isLegendActive').mockReturnValue(false);
      });

      it('should not generate when forceGenerate is false', async () => {
        const result = await legendProcessor.generateActiveLegendOnCanvas(activeDrawing, annotationGroups, null, false);

        expect(result).toBeFalsy();
        expect(legendAnnotationProcessor.filterValidAnnotationGroups).not.toHaveBeenCalled();
      });

      it('should not generate when forceGenerate is not provided (defaults to false)', async () => {
        const result = await legendProcessor.generateActiveLegendOnCanvas(activeDrawing, annotationGroups, null);

        expect(result).toBeFalsy();
        expect(legendAnnotationProcessor.filterValidAnnotationGroups).not.toHaveBeenCalled();
      });

      it('should generate when forceGenerate is true even though legend is not active', async () => {
        const groups: AnnotationGroup[] = [];
        (legendAnnotationProcessor.filterValidAnnotationGroups as jest.Mock).mockImplementation(() => groups);
        const items: LegendItem[] = [];
        (legendItemProcessor.generateLegendItems as jest.Mock).mockImplementation(() => items);

        const result = await legendProcessor.generateActiveLegendOnCanvas(
          activeDrawing,
          annotationGroups,
          mepCanvas,
          true
        );

        expect(result).toBeTruthy();
        expect(legendAnnotationProcessor.filterValidAnnotationGroups).toHaveBeenCalledWith(annotationGroups);
        expect(legendItemProcessor.generateLegendItems).toHaveBeenCalledWith(groups);
        expect(drawingsFacade.saveLegend).toHaveBeenCalledWith('drawingId', {
          active: true,
          position: { top: -25, left: 100, angle: 0, scaleX: 1, scaleY: 1 },
          sortItem: { property: 'quantity', direction: SORT_DIRECTION.Ascending },
        } as Legend);
      });
    });
  });

  describe('toggleLegend', () => {
    describe('to true', () => {
      it('should not display if there is no active drawing given', async () => {
        activeDrawing = null;
        await legendProcessor.toggleLegend(true, activeDrawing, annotationGroups, mepCanvas, undefined);

        expect(legendAnnotationProcessor.filterValidAnnotationGroups).not.toHaveBeenCalled();
      });

      it('should not display if there is no given active drawing does not have an id', async () => {
        activeDrawing = {} as Drawing;
        await legendProcessor.toggleLegend(true, activeDrawing, annotationGroups, mepCanvas, undefined);

        expect(legendAnnotationProcessor.filterValidAnnotationGroups).not.toHaveBeenCalled();
      });

      it('should not display if there are no active annotations given', async () => {
        annotationGroups = null;
        await legendProcessor.toggleLegend(
          true,
          activeDrawing,
          annotationGroups,
          mepCanvas,
          getBackgroundCanvasTopLeft
        );

        expect(legendAnnotationProcessor.filterValidAnnotationGroups).not.toHaveBeenCalled();
      });

      it('should not display if canvas is not defined', async () => {
        await legendProcessor.toggleLegend(true, activeDrawing, annotationGroups, undefined, undefined);

        expect(legendAnnotationProcessor.filterValidAnnotationGroups).not.toHaveBeenCalled();
      });

      describe('happy', () => {
        let legend;
        beforeEach(() => {
          // ARRANGE
          mepCanvas = {
            add: jest.fn() as any,
            getObjects: jest.fn().mockReturnValue([]) as any,
            requestRenderAll: jest.fn() as any,
          } as fabric.MepCanvas;

          const groups: AnnotationGroup[] = [
            { annotations: [{}, {}, {}] } as AnnotationGroup,
            { annotations: [{}, {}] } as AnnotationGroup,
          ];
          (legendAnnotationProcessor.filterValidAnnotationGroups as jest.Mock).mockImplementation(() => groups);

          const items: LegendItem[] = [
            {
              estimator: 'Z.B.',
              quantity: 4,
              type: { key: 'pointGroup', value: 'Count' },
              description: ['First item, first description row', 'first item, second description row'],
              showQuantity: false,
              svgShapes: [
                {
                  svg: '<g><test>first item circle</test></g>',
                  svgType: 'circle',
                },
              ],
              style: [],
            },
            {
              estimator: 'A.D.',
              quantity: 77.68,
              type: { key: 'connectedLine', value: 'Length' },
              description: [],
              showQuantity: true,
              svgShapes: [
                {
                  svg: '<g><test>second item line</test></g>',
                  svgType: 'line',
                },
                {
                  svg: '<g><test>second item circle</test></g>',
                  svgType: 'circle',
                },
              ],
              style: [],
            },
            {
              estimator: 'A.D.',
              quantity: 77.68,
              type: { key: '', value: 'test' },
              description: [],
              showQuantity: true,
              svgShapes: [
                {
                  svg: '<g><test>third item line</test></g>',
                  svgType: 'line',
                },
                {
                  svg: '<g><test>third item circle</test></g>',
                  svgType: 'circle',
                },
              ],
              style: [],
            },
          ];
          (legendItemProcessor.generateLegendItems as jest.Mock).mockImplementation(() => items);

          const legendItemObjects = [
            {
              type: 'text',
              left: 21.51,
              top: 12.36,
              width: 43.02,
              height: 20.34,
              text: 'Style',
              id: '_1',
            },
            {
              type: 'text',
              left: 161.5,
              top: 12.36,
              width: 73,
              height: 20.34,
              text: 'Quantity',
              id: 'sortLegendQuantity_2',
            },
            {
              type: 'text',
              left: 299.51,
              top: 12.36,
              width: 99.02,
              height: 20.34,
              text: 'Description',
              id: 'sortLegendDescription_3',
            },
            {
              type: 'text',
              left: 395.34,
              top: 12.36,
              width: 40.68,
              height: 20.34,
              text: 'Type',
              id: 'sortLegendType_4',
            },
            {
              type: 'text',
              left: 541.51,
              top: 12.36,
              width: 83.02,
              height: 20.34,
              text: 'Estimator',
              id: 'sortLegendEstimator_5',
            },
            {
              type: 'text',
              left: 130.01,
              top: 56.36,
              width: 10.01,
              height: 20.34,
              text: '4',
              id: 'quantityItem_2',
            },
            {
              type: 'text',
              left: 369.52,
              top: 56.36,
              width: 239.04,
              height: 20.34,
              text: 'First item, first description row',
              id: 'descriptionItem_3',
            },
            {
              type: 'text',
              left: 381.05,
              top: 96.36,
              width: 262.1,
              height: 20.34,
              text: 'first item, second description row',
              id: 'descriptionItem_3',
            },
            {
              type: 'text',
              left: 419.53,
              top: 56.36,
              width: 89.06,
              height: 20.34,
              text: 'pointGroup',
              id: 'typeItem_4',
            },
            {
              type: 'text',
              left: 516.5,
              top: 56.36,
              width: 33,
              height: 20.34,
              text: 'Z.B.',
              id: 'estimatorItem_5',
            },
            {
              type: 'text',
              left: 155.02,
              top: 136.36,
              width: 60.04,
              height: 20.34,
              text: '77.68m',
              id: 'quantityItem_2',
            },
            {
              type: 'text',
              left: 433.55,
              top: 136.36,
              width: 117.1,
              height: 20.34,
              text: 'connectedLine',
              id: 'typeItem_4',
            },
            {
              type: 'text',
              left: 517.5,
              top: 136.36,
              width: 35.01,
              height: 20.34,
              text: 'A.D.',
              id: 'estimatorItem_5',
            },
            {
              type: 'rect',
              left: 350,
              top: 165,
              width: 700,
              height: 20,
            },
          ] as any as (fabric.Object & Annotation)[];
          (fabric.loadSVGFromString as jest.Mock).mockImplementation((svgString, callback) => {
            callback(legendItemObjects, {});
          });

          legend = {
            set(props) {
              Object.assign(this, props);
              return this;
            },
            setCoords: jest.fn(),
          } as any as fabric.Group & Annotation;
          jest.spyOn(fabric.util, 'groupSVGElements').mockImplementation(() => legend);
        });

        it('should generate legend and save it', async () => {
          // ACT
          await legendProcessor.toggleLegend(
            true,
            activeDrawing,
            annotationGroups,
            mepCanvas,
            getBackgroundCanvasTopLeft
          );

          // ASSERT
          const legendSvgString = (fabric.loadSVGFromString as jest.Mock).mock.calls[
            (fabric.loadSVGFromString as jest.Mock).mock.calls.length - 1
          ][0];
          const trimmedLegendSvgString = legendSvgString
            .split('\n')
            .map((x) => x.trim())
            .join('');
          const svgStart = `<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' preserveAspectRatio='xMinYMin'><title>Legend</title>`;
          const svgHeader = `<g x='0' font-family='Helvetica, Arial, sans-serif' font-size='18px' font-weight='bold' text-anchor='start'><text  id='_1'  x='0' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.style</text><text  id='sortLegendQuantity_2'  x='125' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.quantity</text><text  id='sortLegendDescription_3'  x='250' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.description</text><text  id='sortLegendType_4'  x='375' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.type</text><text  id='sortLegendEstimator_5'  x='500' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.estimator</text></g>`;
          const svgRow1 = `<g x="0" y="35" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(15, 55)"><test>first item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>4</text><g x="250" dy="1.5em"><text id="descriptionItem_3" x="250" y="35" text-anchor="start">First item, first description row</text><text id="descriptionItem_3" x="250" y="75" text-anchor="start">first item, second description row</text></g><text id="typeItem_4" x="375" dy='1.5em'>Count</text><text id="estimatorItem_5" x="500" dy='1.5em'>Z.B.</text></g>`;
          const svgRow2 = `<g x="0" y="115" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 135)"><test>second item line</test></g><g transform="translate(15, 135)"><test>second item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>77.68m</text><text id="typeItem_4" x="375" dy='1.5em'>Length</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
          const svgRow3 = `<g x="0" y="155" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 175)"><test>third item line</test></g><g transform="translate(15, 175)"><test>third item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>77.68m</text><text id="typeItem_4" x="375" dy='1.5em'>test</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
          const svgEnd = `<rect x='0' width='700' fill-opacity='0'  height='20' y='195'></rect></svg>`;
          const expectedSvgString = svgStart + svgHeader + svgRow1 + svgRow2 + svgRow3 + svgEnd;
          expectStringToEqual(trimmedLegendSvgString, expectedSvgString, 40);

          // verify shiftColumnsByMaxDescription
          const svgElements = (fabric.util.groupSVGElements as jest.Mock).mock.calls[
            (fabric.util.groupSVGElements as jest.Mock).mock.calls.length - 1
          ][0] as any[];
          const partialExpectedSvgElements = [
            { id: '_1', left: 21.51 },
            { id: 'sortLegendQuantity_2', left: 161.5 },
            { id: 'sortLegendDescription_3', left: 299.51 },
            { id: 'sortLegendType_4', left: 587.44 },
            { id: 'sortLegendEstimator_5', left: 733.61 },
            { id: 'quantityItem_2', left: 130.01 },
            { id: 'descriptionItem_3', left: 369.52 },
            { id: 'typeItem_4', left: 611.63 },
            { id: 'estimatorItem_5', left: 708.6 },
            { id: 'quantityItem_2', left: 130.01 },
            { id: 'typeItem_4', left: 611.63 },
            { id: 'estimatorItem_5', left: 708.6 },
          ];
          partialExpectedSvgElements.forEach((expected) => {
            const actual = svgElements.find((x) => x.id === expected.id);
            expect(actual.left).toBeCloseTo(expected.left);
          });

          expect(mepCanvas.add).toHaveBeenCalledWith(legend);
          expect(legend.id).toEqual(FABRIC_LEGEND_ID);
          expect(legend.groupId).toEqual(FABRIC_LEGEND_GROUP_ID);
          expect(legend.groupType).toEqual(MiscFabricGroupType.legend);
          expect(legend.selectable).toEqual(true);
          expect(legend.hidden).toEqual(false);
          expect(legend.counted).toEqual(true);
          expect(legend.subTargetCheck).toEqual(true);
          expect(legend.left).toEqual(100);
          expect(legend.top).toEqual(-25);
          expect(legend.originX).toEqual('left');
          expect(legend.originY).toEqual('top');
          expect(legend.angle).toEqual(0);
          expect(legend.scaleX).toEqual(1);
          expect(legend.scaleY).toEqual(1);
          expect(legend.lockUniScaling).toEqual(true);
          expect(legend.lockScalingFlip).toEqual(true);

          expect(drawingsFacade.saveLegend).toHaveBeenCalledWith('drawingId', {
            active: true,
            position: { top: -25, left: 100, angle: 0, scaleX: 1, scaleY: 1 },
            sortItem: { property: 'quantity', direction: SORT_DIRECTION.Ascending },
          } as Legend);
        });

        it('should read legend options from active drawing if legend is already generated when toggled', async () => {
          activeDrawing.legend = {
            active: true,
            position: {
              top: -250,
              left: -140,
              angle: 0,
              scaleX: 2,
              scaleY: 1.5,
            },
            sortItem: {
              property: 'quantity',
              direction: SORT_DIRECTION.Descending,
            },
          };

          // ACT
          await legendProcessor.toggleLegend(true, activeDrawing, annotationGroups, mepCanvas, undefined);

          // ASSERT
          const legendSvgString = (fabric.loadSVGFromString as jest.Mock).mock.calls[
            (fabric.loadSVGFromString as jest.Mock).mock.calls.length - 1
          ][0];
          const trimmedLegendSvgString = legendSvgString
            .split('\n')
            .map((x) => x.trim())
            .join('');

          //sort descendent by quantity => second item, third item, first item
          const svgStart = `<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' preserveAspectRatio='xMinYMin'><title>Legend</title>`;
          const svgHeader = `<g x='0' font-family='Helvetica, Arial, sans-serif' font-size='18px' font-weight='bold' text-anchor='start'><text  id='_1'  x='0' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.style</text><text  id='sortLegendQuantity_2'  x='125' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.quantity</text><text  id='sortLegendDescription_3'  x='250' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.description</text><text  id='sortLegendType_4'  x='375' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.type</text><text  id='sortLegendEstimator_5'  x='500' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.estimator</text></g>`;
          const svgRow1 = `<g x="0" y="35" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 55)"><test>second item line</test></g><g transform="translate(15, 55)"><test>second item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>77.68m</text><text id="typeItem_4" x="375" dy='1.5em'>Length</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
          const svgRow2 = `<g x="0" y="75" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 95)"><test>third item line</test></g><g transform="translate(15, 95)"><test>third item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>77.68m</text><text id="typeItem_4" x="375" dy='1.5em'>test</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
          const svgRow3 = `<g x="0" y="115" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(15, 135)"><test>first item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>4</text><g x="250" dy="1.5em"><text id="descriptionItem_3" x="250" y="115" text-anchor="start">First item, first description row</text><text id="descriptionItem_3" x="250" y="155" text-anchor="start">first item, second description row</text></g><text id="typeItem_4" x="375" dy='1.5em'>Count</text><text id="estimatorItem_5" x="500" dy='1.5em'>Z.B.</text></g>`;
          const svgEnd = `<rect x='0' width='700' fill-opacity='0'  height='20' y='195'></rect></svg>`;
          const expectedSvgString = svgStart + svgHeader + svgRow1 + svgRow2 + svgRow3 + svgEnd;
          expectStringToEqual(trimmedLegendSvgString, expectedSvgString, 40);

          // verify shiftColumnsByMaxDescription
          const svgElements = (fabric.util.groupSVGElements as jest.Mock).mock.calls[
            (fabric.util.groupSVGElements as jest.Mock).mock.calls.length - 1
          ][0] as any[];
          const partialExpectedSvgElements = [
            { id: '_1', left: 21.51 },
            { id: 'sortLegendQuantity_2', left: 161.5 },
            { id: 'sortLegendDescription_3', left: 299.51 },
            { id: 'sortLegendType_4', left: 587.44 },
            { id: 'sortLegendEstimator_5', left: 733.61 },
            { id: 'quantityItem_2', left: 130.01 },
            { id: 'descriptionItem_3', left: 369.52 },
            { id: 'typeItem_4', left: 611.63 },
            { id: 'estimatorItem_5', left: 708.6 },
            { id: 'quantityItem_2', left: 130.01 },
            { id: 'typeItem_4', left: 611.63 },
            { id: 'estimatorItem_5', left: 708.6 },
          ];
          partialExpectedSvgElements.forEach((expected) => {
            const actual = svgElements.find((x) => x.id === expected.id);
            expect(actual.left).toBeCloseTo(expected.left);
          });

          expect(mepCanvas.add).toHaveBeenCalledWith(legend);
          expect(legend.id).toEqual(FABRIC_LEGEND_ID);
          expect(legend.groupId).toEqual(FABRIC_LEGEND_GROUP_ID);
          expect(legend.groupType).toEqual(MiscFabricGroupType.legend);
          expect(legend.selectable).toEqual(true);
          expect(legend.hidden).toEqual(false);
          expect(legend.counted).toEqual(true);
          expect(legend.subTargetCheck).toEqual(true);
          expect(legend.left).toEqual(-140);
          expect(legend.top).toEqual(-250);
          expect(legend.angle).toEqual(0);
          expect(legend.scaleX).toEqual(2);
          expect(legend.scaleY).toEqual(1.5);
          expect(legend.lockUniScaling).toEqual(true);
          expect(legend.lockScalingFlip).toEqual(true);

          //nothing changed, so no call for save
          expect(drawingsFacade.saveLegend).not.toHaveBeenCalled();
        });
      });

      describe('updateDrawingLegendOptions', () => {
        beforeEach(() => {
          mepCanvas = {
            add: jest.fn() as any,
            getObjects: jest.fn().mockReturnValue([]) as any,
            requestRenderAll: jest.fn() as any,
          } as fabric.MepCanvas;

          (legendItemProcessor.generateLegendItems as jest.Mock).mockImplementation(() => []);
        });

        it('should not save legend if options are the same', async () => {
          activeDrawing.legend = {
            active: true,
            position: {
              top: -120,
              left: -100,
              angle: 0,
              scaleX: 2,
              scaleY: 1.5,
            },
            sortItem: {
              property: 'quantity',
              direction: SORT_DIRECTION.Ascending,
            },
          };
          await legendProcessor.toggleLegend(true, activeDrawing, annotationGroups, mepCanvas, undefined);
          expect(drawingsFacade.saveLegend).not.toHaveBeenCalled();
        });

        it('should save legend if options are different', async () => {
          activeDrawing.legend = { active: false } as Legend;
          await legendProcessor.toggleLegend(
            true,
            activeDrawing,
            annotationGroups,
            mepCanvas,
            getBackgroundCanvasTopLeft
          );
          expect(drawingsFacade.saveLegend).toHaveBeenCalledWith('drawingId', {
            active: true,
            position: { top: -25, left: 100, angle: 0, scaleX: 1, scaleY: 1 },
            sortItem: { property: 'quantity', direction: SORT_DIRECTION.Ascending },
          } as Legend);
        });

        it('should save legend if position is changed', async () => {
          activeDrawing.legend = {
            active: true,
            position: {
              top: -120,
              left: -100,
              angle: 0,
              scaleX: 2,
              scaleY: 1.5,
            },
            sortItem: {
              property: 'quantity',
              direction: SORT_DIRECTION.Ascending,
            },
          };

          await legendProcessor.saveLegendPosition(
            {
              top: -180,
              left: -50,
              angle: 0,
              scaleX: 2,
              scaleY: 1.5,
            },
            activeDrawing
          );
          expect(drawingsFacade.saveLegend).toHaveBeenCalledWith('drawingId', {
            active: true,
            position: {
              top: -180,
              left: -50,
              angle: 0,
              scaleX: 2,
              scaleY: 1.5,
            },
            sortItem: {
              property: 'quantity',
              direction: SORT_DIRECTION.Ascending,
            },
          });
        });
      });
    });

    describe('to false', () => {
      it('should remove an existing legend from canvas', () => {
        const canvasObjects = [];
        mepCanvas = {
          remove: jest.fn(),
          requestRenderAll: jest.fn(),
          getObjects: () => [...canvasObjects],
        } as any as fabric.MepCanvas;

        const legend = {
          canvas: mepCanvas,
          groupType: MiscFabricGroupType.legend,
        } as any as fabric.Object & Annotation;
        canvasObjects.push(legend);

        const notLegend = {
          canvas: mepCanvas,
          groupType: `not${MiscFabricGroupType.legend}`,
        } as any as fabric.Object & Annotation;
        canvasObjects.push(notLegend);

        legendProcessor.toggleLegend(false, activeDrawing, annotationGroups, mepCanvas, undefined);

        expect(mepCanvas.remove).toHaveBeenCalledWith(legend);
        expect(mepCanvas.remove).not.toHaveBeenCalledWith(notLegend);
        expect(mepCanvas.requestRenderAll).toHaveBeenCalled();
      });
    });
  });

  describe('refreshLegend', () => {
    it('should do nothing if there is no active drawing', () => {
      activeDrawing = undefined;
      jest.spyOn(legendProcessor, 'toggleLegend');

      legendProcessor.refreshLegend(activeDrawing, annotationGroups, mepCanvas);

      expect(legendProcessor.toggleLegend).not.toHaveBeenCalled();
    });

    it('should do nothing if active drawing has no legend', () => {
      activeDrawing.legend = undefined;
      jest.spyOn(legendProcessor, 'toggleLegend');

      legendProcessor.refreshLegend(activeDrawing, annotationGroups, mepCanvas);

      expect(legendProcessor.toggleLegend).not.toHaveBeenCalled();
    });

    it('should toggle legend on if it is active', () => {
      jest.spyOn(legendProcessor, 'isLegendActive').mockReturnValue(true);
      jest.spyOn(legendProcessor, 'toggleLegend').mockImplementation();

      legendProcessor.refreshLegend(activeDrawing, annotationGroups, mepCanvas);

      expect(legendProcessor.toggleLegend).toHaveBeenCalledWith(
        true,
        activeDrawing,
        annotationGroups,
        mepCanvas,
        undefined
      );
    });

    it('should toggle legend off if it is not active', () => {
      jest.spyOn(legendProcessor, 'isLegendActive').mockReturnValue(false);
      jest.spyOn(legendProcessor, 'toggleLegend').mockImplementation();

      legendProcessor.refreshLegend(activeDrawing, annotationGroups, mepCanvas);

      expect(legendProcessor.toggleLegend).toHaveBeenCalledWith(
        false,
        activeDrawing,
        annotationGroups,
        mepCanvas,
        undefined
      );
    });
  });

  describe('isLegendActive', () => {
    it('should return true if given drawing has an active legend', () => {
      activeDrawing.legend = { active: true } as Legend;

      const result = legendProcessor.isLegendActive(activeDrawing);

      expect(result).toBe(true);
    });

    it('should return false if given drawing legend is not active', () => {
      activeDrawing.legend = { active: false } as Legend;

      const result = legendProcessor.isLegendActive(activeDrawing);

      expect(result).toBe(false);
    });

    it('should return false if given drawing does not have a legend', () => {
      delete activeDrawing.legend;

      const result = legendProcessor.isLegendActive(activeDrawing);

      expect(result).toBe(false);
    });

    it('should return false if given drawing is undefined', () => {
      const result = legendProcessor.isLegendActive(undefined);

      expect(result).toBe(false);
    });
  });

  describe('sortLegend', () => {
    let items: LegendItem[];
    beforeEach(() => {
      items = [
        {
          estimator: 'Z.B.',
          quantity: 6,
          type: { key: 'pointGroup', value: 'Count' },
          description: ['First item, first description row', 'first item, second description row'],
          showQuantity: false,
          svgShapes: [
            {
              svg: '<g><test>first item circle</test></g>',
              svgType: 'circle',
            },
          ],
          style: [],
        },
        {
          estimator: 'A.D.',
          quantity: 77.68,
          type: { key: 'connectedLine', value: 'Length' },
          description: [],
          showQuantity: true,
          svgShapes: [
            {
              svg: '<g><test>second item line</test></g>',
              svgType: 'line',
            },
            {
              svg: '<g><test>second item circle</test></g>',
              svgType: 'circle',
            },
          ],
          style: [],
        },
        {
          estimator: 'A.D.',
          quantity: 5,
          type: { key: '', value: 'test' },
          description: [],
          showQuantity: true,
          svgShapes: [
            {
              svg: '<g><test>third item line</test></g>',
              svgType: 'line',
            },
            {
              svg: '<g><test>third item circle</test></g>',
              svgType: 'circle',
            },
          ],
          style: [],
        },
      ];

      const legend = {
        set(props) {
          Object.assign(this, props);
          return this;
        },
        setCoords: jest.fn(),
      } as any as fabric.Group & Annotation;
      jest.spyOn(fabric.util, 'groupSVGElements').mockImplementation((elements, options) => legend);
    });

    it('should not sort if there is no active drawing given', async () => {
      activeDrawing = null;
      await legendProcessor.sortLegend('sortLegendQuantity_2', activeDrawing);

      expect(legendAnnotationProcessor.filterValidAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should not sort if there is no annotations', async () => {
      annotationGroups = null;
      await legendProcessor.sortLegend('sortLegendQuantity_2', activeDrawing);

      expect(legendAnnotationProcessor.filterValidAnnotationGroups).not.toHaveBeenCalled();
    });

    [null, undefined, '', 'sortLegendQuantity', 'sortUnknown_1'].forEach((columnHeaderId) => {
      it(`should not sort for invalid column id (${JSON.stringify(columnHeaderId)})`, async () => {
        await legendProcessor.sortLegend(columnHeaderId, activeDrawing);

        expect(legendAnnotationProcessor.filterValidAnnotationGroups).not.toHaveBeenCalled();
      });
    });

    it('should reverse sorting on multiple press on same column', async () => {
      const groups: AnnotationGroup[] = [];
      (legendAnnotationProcessor.filterValidAnnotationGroups as jest.Mock).mockImplementation(() => groups);
      const items: LegendItem[] = [];
      (legendItemProcessor.generateLegendItems as jest.Mock).mockImplementation(() => items);

      //call toggleLegend to have default position
      await legendProcessor.toggleLegend(true, activeDrawing, annotationGroups, mepCanvas, getBackgroundCanvasTopLeft);
      expect(drawingsFacade.saveLegend).toHaveBeenCalledWith('drawingId', {
        active: true,
        position: { top: -25, left: 100, angle: 0, scaleX: 1, scaleY: 1 },
        sortItem: {
          direction: SORT_DIRECTION.Ascending,
          property: LEGEND_CONSTANTS.QUANTITY_PROPERTY,
        },
      } as Legend);
      (drawingsFacade.saveLegend as jest.Mock).mockClear();

      await legendProcessor.sortLegend('sortLegendQuantity_2', activeDrawing);
      expect(drawingsFacade.saveLegend).toHaveBeenCalledWith('drawingId', {
        active: true,
        position: { top: -25, left: 100, angle: 0, scaleX: 1, scaleY: 1 },
        sortItem: {
          direction: SORT_DIRECTION.Descending,
          property: LEGEND_CONSTANTS.QUANTITY_PROPERTY,
        },
      } as Legend);
      (drawingsFacade.saveLegend as jest.Mock).mockClear();

      await legendProcessor.sortLegend('sortLegendQuantity_2', activeDrawing);
      expect(drawingsFacade.saveLegend).toHaveBeenCalledWith('drawingId', {
        active: true,
        position: { top: -25, left: 100, angle: 0, scaleX: 1, scaleY: 1 },
        sortItem: {
          direction: SORT_DIRECTION.Ascending,
          property: LEGEND_CONSTANTS.QUANTITY_PROPERTY,
        },
      } as Legend);
    });

    it('should sort Ascending when change pressed column', async () => {
      const groups: AnnotationGroup[] = [];
      (legendAnnotationProcessor.filterValidAnnotationGroups as jest.Mock).mockImplementation(() => groups);
      const items: LegendItem[] = [];
      (legendItemProcessor.generateLegendItems as jest.Mock).mockImplementation(() => items);

      //call toggleLegend to have default position
      await legendProcessor.toggleLegend(true, activeDrawing, annotationGroups, mepCanvas, getBackgroundCanvasTopLeft);
      expect(drawingsFacade.saveLegend).toHaveBeenCalledWith('drawingId', {
        active: true,
        position: { top: -25, left: 100, angle: 0, scaleX: 1, scaleY: 1 },
        sortItem: {
          direction: SORT_DIRECTION.Ascending,
          property: LEGEND_CONSTANTS.QUANTITY_PROPERTY,
        },
      });
      (drawingsFacade.saveLegend as jest.Mock).mockReset();

      await legendProcessor.sortLegend('sortLegendEstimator_5', activeDrawing);
      expect(drawingsFacade.saveLegend).toHaveBeenCalledWith('drawingId', {
        active: true,
        position: { top: -25, left: 100, angle: 0, scaleX: 1, scaleY: 1 },
        sortItem: {
          direction: SORT_DIRECTION.Ascending,
          property: LEGEND_CONSTANTS.ESTIMATOR_PROPERTY,
        },
      });
    });

    it('should sort by description', async () => {
      const groups: AnnotationGroup[] = [];
      items[1].description = [''];
      items[2].description = ['3'];
      (legendAnnotationProcessor.filterValidAnnotationGroups as jest.Mock).mockImplementation(() => groups);
      (legendItemProcessor.generateLegendItems as jest.Mock).mockImplementation(() => items);

      //call toggleLegend to have default position
      await legendProcessor.toggleLegend(true, activeDrawing, annotationGroups, mepCanvas, getBackgroundCanvasTopLeft);
      const legendSvgString = (fabric.loadSVGFromString as jest.Mock).mock.calls[
        (fabric.loadSVGFromString as jest.Mock).mock.calls.length - 1
      ][0];

      await legendProcessor.sortLegend('sortLegendDescription_3', activeDrawing);
      await legendProcessor.refreshLegend(activeDrawing, annotationGroups, mepCanvas);
      let legendSvgStringAfterSort = (fabric.loadSVGFromString as jest.Mock).mock.calls[
        (fabric.loadSVGFromString as jest.Mock).mock.calls.length - 1
      ][0];
      const trimmedLegendSvgStringAscending = legendSvgStringAfterSort
        .split('\n')
        .map((x) => x.trim())
        .join('');

      expect(legendSvgString).not.toEqual(legendSvgStringAfterSort);

      //'', 3, First item
      const svgStart = `<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' preserveAspectRatio='xMinYMin'><title>Legend</title>`;
      const svgHeader = `<g x='0' font-family='Helvetica, Arial, sans-serif' font-size='18px' font-weight='bold' text-anchor='start'><text  id='_1'  x='0' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.style</text><text  id='sortLegendQuantity_2'  x='125' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.quantity</text><text  id='sortLegendDescription_3'  x='250' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.description</text><text  id='sortLegendType_4'  x='375' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.type</text><text  id='sortLegendEstimator_5'  x='500' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.estimator</text></g>`;
      let svgRow1 = `<g x="0" y="35" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 55)"><test>second item line</test></g><g transform="translate(15, 55)"><test>second item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>77.68m</text><g x="250" dy="1.5em"><text id="descriptionItem_3" x="250" y="35" text-anchor="start"></text></g><text id="typeItem_4" x="375" dy='1.5em'>Length</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
      let svgRow2 = `<g x="0" y="75" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 95)"><test>third item line</test></g><g transform="translate(15, 95)"><test>third item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>5m</text><g x="250" dy="1.5em"><text id="descriptionItem_3" x="250" y="75" text-anchor="start">3</text></g><text id="typeItem_4" x="375" dy='1.5em'>test</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
      let svgRow3 = `<g x="0" y="115" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(15, 135)"><test>first item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>6</text><g x="250" dy="1.5em"><text id="descriptionItem_3" x="250" y="115" text-anchor="start">First item, first description row</text><text id="descriptionItem_3" x="250" y="155" text-anchor="start">first item, second description row</text></g><text id="typeItem_4" x="375" dy='1.5em'>Count</text><text id="estimatorItem_5" x="500" dy='1.5em'>Z.B.</text></g>`;
      const svgEnd = `<rect x='0' width='700' fill-opacity='0'  height='20' y='195'></rect></svg>`;
      let expectedSvgString = svgStart + svgHeader + svgRow1 + svgRow2 + svgRow3 + svgEnd;

      expectStringToEqual(trimmedLegendSvgStringAscending, expectedSvgString, 40);

      await legendProcessor.sortLegend('sortLegendDescription_3', activeDrawing);
      await legendProcessor.refreshLegend(activeDrawing, annotationGroups, mepCanvas);
      legendSvgStringAfterSort = (fabric.loadSVGFromString as jest.Mock).mock.calls[
        (fabric.loadSVGFromString as jest.Mock).mock.calls.length - 1
      ][0];
      const trimmedLegendSvgStringDescending = legendSvgStringAfterSort
        .split('\n')
        .map((x) => x.trim())
        .join('');

      expect(trimmedLegendSvgStringAscending).not.toEqual(trimmedLegendSvgStringDescending);

      // First item, 3, ''
      svgRow1 = `<g x="0" y="35" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(15, 55)"><test>first item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>6</text><g x="250" dy="1.5em"><text id="descriptionItem_3" x="250" y="35" text-anchor="start">First item, first description row</text><text id="descriptionItem_3" x="250" y="75" text-anchor="start">first item, second description row</text></g><text id="typeItem_4" x="375" dy='1.5em'>Count</text><text id="estimatorItem_5" x="500" dy='1.5em'>Z.B.</text></g>`;
      svgRow2 = `<g x="0" y="115" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 135)"><test>third item line</test></g><g transform="translate(15, 135)"><test>third item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>5m</text><g x="250" dy="1.5em"><text id="descriptionItem_3" x="250" y="115" text-anchor="start">3</text></g><text id="typeItem_4" x="375" dy='1.5em'>test</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
      svgRow3 = `<g x="0" y="155" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 175)"><test>second item line</test></g><g transform="translate(15, 175)"><test>second item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>77.68m</text><g x="250" dy="1.5em"><text id="descriptionItem_3" x="250" y="155" text-anchor="start"></text></g><text id="typeItem_4" x="375" dy='1.5em'>Length</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;

      expectedSvgString = svgStart + svgHeader + svgRow1 + svgRow2 + svgRow3 + svgEnd;
      expectStringToEqual(trimmedLegendSvgStringDescending, expectedSvgString, 40);
    });

    it('should sort by estimator column should put A.D estimator first and Z.B last', async () => {
      const groups: AnnotationGroup[] = [];
      (legendAnnotationProcessor.filterValidAnnotationGroups as jest.Mock).mockImplementation(() => groups);
      (legendItemProcessor.generateLegendItems as jest.Mock).mockImplementation(() => items);

      //call toggleLegend to have default position
      await legendProcessor.toggleLegend(true, activeDrawing, annotationGroups, mepCanvas, getBackgroundCanvasTopLeft);
      const legendSvgString = (fabric.loadSVGFromString as jest.Mock).mock.calls[
        (fabric.loadSVGFromString as jest.Mock).mock.calls.length - 1
      ][0];

      await legendProcessor.sortLegend('sortLegendEstimator_5', activeDrawing);
      await legendProcessor.refreshLegend(activeDrawing, annotationGroups, mepCanvas);
      const legendSvgStringAfterSort = (fabric.loadSVGFromString as jest.Mock).mock.calls[
        (fabric.loadSVGFromString as jest.Mock).mock.calls.length - 1
      ][0];
      const trimmedLegendSvgStringAscending = legendSvgStringAfterSort
        .split('\n')
        .map((x) => x.trim())
        .join('');

      expect(legendSvgString).not.toEqual(legendSvgStringAfterSort);

      //A.D., A.D., Z.B
      const svgStart = `<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' preserveAspectRatio='xMinYMin'><title>Legend</title>`;
      const svgHeader = `<g x='0' font-family='Helvetica, Arial, sans-serif' font-size='18px' font-weight='bold' text-anchor='start'><text  id='_1'  x='0' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.style</text><text  id='sortLegendQuantity_2'  x='125' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.quantity</text><text  id='sortLegendDescription_3'  x='250' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.description</text><text  id='sortLegendType_4'  x='375' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.type</text><text  id='sortLegendEstimator_5'  x='500' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.estimator</text></g>`;
      const svgRow1 = `<g x="0" y="35" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 55)"><test>third item line</test></g><g transform="translate(15, 55)"><test>third item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>5m</text><text id="typeItem_4" x="375" dy='1.5em'>test</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
      const svgRow2 = `<g x="0" y="75" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 95)"><test>second item line</test></g><g transform="translate(15, 95)"><test>second item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>77.68m</text><text id="typeItem_4" x="375" dy='1.5em'>Length</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
      const svgRow3 = `<g x="0" y="115" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(15, 135)"><test>first item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>6</text><g x="250" dy="1.5em"><text id="descriptionItem_3" x="250" y="115" text-anchor="start">First item, first description row</text><text id="descriptionItem_3" x="250" y="155" text-anchor="start">first item, second description row</text></g><text id="typeItem_4" x="375" dy='1.5em'>Count</text><text id="estimatorItem_5" x="500" dy='1.5em'>Z.B.</text></g>`;
      const svgEnd = `<rect x='0' width='700' fill-opacity='0'  height='20' y='195'></rect></svg>`;
      const expectedSvgString = svgStart + svgHeader + svgRow1 + svgRow2 + svgRow3 + svgEnd;

      expectStringToEqual(trimmedLegendSvgStringAscending, expectedSvgString, 40);
    });

    it('should sort default by quantity Ascending', async () => {
      const groups: AnnotationGroup[] = [];
      (legendAnnotationProcessor.filterValidAnnotationGroups as jest.Mock).mockImplementation(() => groups);
      (legendItemProcessor.generateLegendItems as jest.Mock).mockImplementation(() => items);

      await legendProcessor.toggleLegend(true, activeDrawing, annotationGroups, mepCanvas, getBackgroundCanvasTopLeft);

      const legendSvgString = (fabric.loadSVGFromString as jest.Mock).mock.calls[
        (fabric.loadSVGFromString as jest.Mock).mock.calls.length - 1
      ][0];
      const trimmedLegendSvgString = legendSvgString
        .split('\n')
        .map((x) => x.trim())
        .join('');
      const svgStart = `<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' preserveAspectRatio='xMinYMin'><title>Legend</title>`;
      const svgHeader = `<g x='0' font-family='Helvetica, Arial, sans-serif' font-size='18px' font-weight='bold' text-anchor='start'><text  id='_1'  x='0' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.style</text><text  id='sortLegendQuantity_2'  x='125' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.quantity</text><text  id='sortLegendDescription_3'  x='250' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.description</text><text  id='sortLegendType_4'  x='375' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.type</text><text  id='sortLegendEstimator_5'  x='500' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.estimator</text></g>`;
      const svgRow1_quantity5 = `<g x="0" y="35" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 55)"><test>third item line</test></g><g transform="translate(15, 55)"><test>third item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>5m</text><text id="typeItem_4" x="375" dy='1.5em'>test</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
      const svgRow2_quantity6 = `<g x="0" y="75" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(15, 95)"><test>first item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>6</text><g x="250" dy="1.5em"><text id="descriptionItem_3" x="250" y="75" text-anchor="start">First item, first description row</text><text id="descriptionItem_3" x="250" y="115" text-anchor="start">first item, second description row</text></g><text id="typeItem_4" x="375" dy='1.5em'>Count</text><text id="estimatorItem_5" x="500" dy='1.5em'>Z.B.</text></g>`;
      const svgRow3_quantity77 = `<g x="0" y="155" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 175)"><test>second item line</test></g><g transform="translate(15, 175)"><test>second item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>77.68m</text><text id="typeItem_4" x="375" dy='1.5em'>Length</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
      const svgEnd = `<rect x='0' width='700' fill-opacity='0'  height='20' y='195'></rect></svg>`;
      const expectedSvgString =
        svgStart + svgHeader + svgRow1_quantity5 + svgRow2_quantity6 + svgRow3_quantity77 + svgEnd;

      expectStringToEqual(trimmedLegendSvgString, expectedSvgString, 40);
    });

    it('should sort by value/description of type', async () => {
      const groups: AnnotationGroup[] = [];
      (legendAnnotationProcessor.filterValidAnnotationGroups as jest.Mock).mockImplementation(() => groups);
      (legendItemProcessor.generateLegendItems as jest.Mock).mockImplementation(() => items);

      //call toggleLegend to have default position
      await legendProcessor.toggleLegend(true, activeDrawing, annotationGroups, mepCanvas, getBackgroundCanvasTopLeft);
      const legendSvgString = (fabric.loadSVGFromString as jest.Mock).mock.calls[
        (fabric.loadSVGFromString as jest.Mock).mock.calls.length - 1
      ][0];

      await legendProcessor.sortLegend('sortLegendType_4', activeDrawing);
      await legendProcessor.refreshLegend(activeDrawing, annotationGroups, mepCanvas);
      let legendSvgStringAfterSort = (fabric.loadSVGFromString as jest.Mock).mock.calls[
        (fabric.loadSVGFromString as jest.Mock).mock.calls.length - 1
      ][0];
      const trimmedLegendSvgStringAscending = legendSvgStringAfterSort
        .split('\n')
        .map((x) => x.trim())
        .join('');

      expect(legendSvgString).not.toEqual(legendSvgStringAfterSort);

      //count, length, test
      const svgStart = `<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' preserveAspectRatio='xMinYMin'><title>Legend</title>`;
      const svgHeader = `<g x='0' font-family='Helvetica, Arial, sans-serif' font-size='18px' font-weight='bold' text-anchor='start'><text  id='_1'  x='0' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.style</text><text  id='sortLegendQuantity_2'  x='125' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.quantity</text><text  id='sortLegendDescription_3'  x='250' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.description</text><text  id='sortLegendType_4'  x='375' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.type</text><text  id='sortLegendEstimator_5'  x='500' dy='1em'>sharedGraphicalTakeoffFeature.canvas.legend.header.estimator</text></g>`;
      let svgRow1 = `<g x="0" y="35" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(15, 55)"><test>first item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>6</text><g x="250" dy="1.5em"><text id="descriptionItem_3" x="250" y="35" text-anchor="start">First item, first description row</text><text id="descriptionItem_3" x="250" y="75" text-anchor="start">first item, second description row</text></g><text id="typeItem_4" x="375" dy='1.5em'>Count</text><text id="estimatorItem_5" x="500" dy='1.5em'>Z.B.</text></g>`;
      let svgRow2 = `<g x="0" y="115" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 135)"><test>second item line</test></g><g transform="translate(15, 135)"><test>second item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>77.68m</text><text id="typeItem_4" x="375" dy='1.5em'>Length</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
      let svgRow3 = `<g x="0" y="155" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 175)"><test>third item line</test></g><g transform="translate(15, 175)"><test>third item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>5m</text><text id="typeItem_4" x="375" dy='1.5em'>test</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
      const svgEnd = `<rect x='0' width='700' fill-opacity='0'  height='20' y='195'></rect></svg>`;
      let expectedSvgString = svgStart + svgHeader + svgRow1 + svgRow2 + svgRow3 + svgEnd;

      expectStringToEqual(trimmedLegendSvgStringAscending, expectedSvgString, 40);

      await legendProcessor.sortLegend('sortLegendType_4', activeDrawing);
      await legendProcessor.refreshLegend(activeDrawing, annotationGroups, mepCanvas);
      legendSvgStringAfterSort = (fabric.loadSVGFromString as jest.Mock).mock.calls[
        (fabric.loadSVGFromString as jest.Mock).mock.calls.length - 1
      ][0];
      const trimmedLegendSvgStringDescending = legendSvgStringAfterSort
        .split('\n')
        .map((x) => x.trim())
        .join('');

      expect(trimmedLegendSvgStringAscending).not.toEqual(trimmedLegendSvgStringDescending);

      //test, length, count
      svgRow1 = `<g x="0" y="35" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 55)"><test>third item line</test></g><g transform="translate(15, 55)"><test>third item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>5m</text><text id="typeItem_4" x="375" dy='1.5em'>test</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
      svgRow2 = `<g x="0" y="75" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(52.5, 95)"><test>second item line</test></g><g transform="translate(15, 95)"><test>second item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>77.68m</text><text id="typeItem_4" x="375" dy='1.5em'>Length</text><text id="estimatorItem_5" x="500" dy='1.5em'>A.D.</text></g>`;
      svgRow3 = `<g x="0" y="115" font-family='Helvetica, Arial, sans-serif' font-size='18px' text-anchor='start'><g id="styleItem" x="0" ><g transform="translate(15, 135)"><test>first item circle</test></g></g><text id="quantityItem_2" x="125" dy='1.5em'>6</text><g x="250" dy="1.5em"><text id="descriptionItem_3" x="250" y="115" text-anchor="start">First item, first description row</text><text id="descriptionItem_3" x="250" y="155" text-anchor="start">first item, second description row</text></g><text id="typeItem_4" x="375" dy='1.5em'>Count</text><text id="estimatorItem_5" x="500" dy='1.5em'>Z.B.</text></g>`;
      expectedSvgString = svgStart + svgHeader + svgRow1 + svgRow2 + svgRow3 + svgEnd;
      expectStringToEqual(trimmedLegendSvgStringDescending, expectedSvgString, 40);
    });
  });

  function expectStringToEqual(actual: string, expected: string, errorContextPadding = 10) {
    expect(() => {
      const actualChars = [...actual];
      const expectedChars = [...expected];
      expectedChars.forEach((expectedChar, i) => {
        const actualContext = buildContextOfChars(actualChars, i, errorContextPadding);
        const expectedContext = buildContextOfChars(expectedChars, i, errorContextPadding);
        if (actualChars[i] !== expectedChar) {
          throw `Char at ${i} is not equal.
        expected "${expectedContext}",
         but was "${actualContext}"\n`;
        }
      });
      if (actualChars.length > expectedChars.length) {
        const actualContext = buildContextOfChars(actualChars, expectedChars.length, errorContextPadding);
        const expectedContext = buildContextOfChars(expectedChars, expectedChars.length, errorContextPadding);
        throw `Actual string is longer (${actualChars.length} > ${expectedChars.length}).
      expected "${expectedContext}",
       but was "${actualContext}"\n`;
      }
    }).not.toThrow();
  }

  function buildContextOfChars(chars: string[], position: number, padding: number) {
    let result = '';
    for (let i = position - padding; i < position + padding; i++) {
      if (chars[i] === undefined) {
        continue;
      }
      result += chars[i];
    }
    return result;
  }
});
