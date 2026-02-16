import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  FabricFreehandHighlighterAnnotation,
  FabricLengthTakeoffCircleAnnotation,
  FabricManualCountTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { ObjectFactory } from './object-factory';
import Utilities from './utilities';

describe('objectFactory', () => {
  let objectFactory: ObjectFactory;

  let annotationLayersApi: AnnotationLayersApi;
  let annotationStylesApi: AnnotationStylesApi;
  let estimatesApi: EstimatesApi;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;

  beforeEach(() => {
    annotationLayersApi = MockService(AnnotationLayersApi, {
      get activeLayerId() {
        return signal('test-layer-id');
      },
    });

    annotationStylesApi = MockService(AnnotationStylesApi, {
      get activeStyle() {
        return signal({ lineColor: 'blue', linePattern: LinePatternType.Solid } as Style);
      },
    });

    estimatesApi = MockService(EstimatesApi, {
      get selectedSubJob() {
        return signal({ id: 'test-sub-job-id', name: 'test-sub-job-name' });
      },
      get selectedEstimateId() {
        return signal('test-estimate-id');
      },
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get takeoffInProgress() {
        return signal(undefined);
      },
      get loadedDrawingId() {
        return signal('test-drawing-id');
      },
      get isIsometric() {
        return signal(false);
      },
      get isElevationEnabled() {
        return signal(false);
      },
      get adderOrElevationValue() {
        return signal(5);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    jest.spyOn(fabric, 'Polygon').mockImplementation();

    objectFactory = TestBed.configureTestingModule({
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
        { provide: AnnotationLayersApi, useValue: annotationLayersApi },
        { provide: AnnotationStylesApi, useValue: annotationStylesApi },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(ObjectFactory);
  });

  describe('buildPolygon()', function () {
    it('should not define left and top options', function () {
      objectFactory.buildPolygon({ left: 0, top: 0 }, [{ x: 1, y: 2 }]);

      const options = jest.spyOn(fabric, 'Polygon').mock.lastCall[1];
      expect(options.left).not.toBeDefined();
      expect(options.top).not.toBeDefined();
    });
  });

  describe('buildLinkedView()', function () {
    it('should create a linked view', function () {
      fabric.LinkedView = function (properties) {
        return Object.assign(this, properties);
      } as any;

      const options = {
        groupType: 'linkedVew',
        left: 150,
        top: 25,
        radius: 12.5,
      };
      const result = objectFactory.buildLinkedView(options);

      expect(result.left).toEqual(options.left);
      expect(result.top).toEqual(options.top);
      expect(result.drawingId).toBe('test-drawing-id');
      expect(result.radius).toEqual(options.radius);
      expect(result.linkedView.linkedViewUseRadius).toBe(true);
    });
  });

  describe('buildRectangleWorkspace()', () => {
    it('should use indexed label', () => {
      fabric.RectangleWorkspace = function (properties) {
        return Object.assign(this, properties);
      } as any;
      jest.spyOn(objectFactory, 'getIndexedValue').mockReturnValue('Indexed Label 1');

      const result = objectFactory.buildRectangleWorkspace(
        { label: 'label that should be overriden by the indexed one' },
        0,
        0
      );

      expect(result.label).toBe('Indexed Label 1');
    });
  });

  describe('buildPolygonWorkspace()', () => {
    it('should set points on polygon workspace', () => {
      fabric.PolygonWorkspace = function (points, options) {
        return Object.assign(this, options, {
          type: AnnotationType.polygonWorkspace,
          groupType: AnnotationGroupType.polygonWorkspace,
          points,
        });
      } as any;

      jest.spyOn(objectFactory, 'getIndexedValue').mockReturnValue('Indexed Label 1');

      const result = objectFactory.buildPolygonWorkspace({}, [{ x: 1, y: 2 }]);
      expect(result).toEqual(
        expect.objectContaining({
          type: AnnotationType.polygonWorkspace,
          groupType: AnnotationGroupType.polygonWorkspace,
          points: [{ x: 1, y: 2 }],
          label: 'Indexed Label 1',
        })
      );
    });
  });

  describe('buildHighlighterPath()', () => {
    it('happy', () => {
      jest.spyOn(annotationStylesApi, 'activeStyle').mockImplementation(
        signal({
          lineColor: 'red',
          highlighterColor: 'pink',
          strokeWidth: 5,
          highlighterWidth: 20,
          transparency: 50,
          linePattern: LinePatternType.Solid,
        } as Style)
      );

      const pathObject: Partial<FabricFreehandHighlighterAnnotation> = {
        left: 33,
        top: 11,
        groupType: AnnotationGroupType.freehandHighlighter,
      };
      const result = objectFactory.buildHighlighterPath(pathObject as any, {
        opacity: 0.123,
      }) as FabricFreehandHighlighterAnnotation;

      expect(result.left).toEqual(33);
      expect(result.top).toEqual(11);
      expect(result.baseStroke).toEqual('pink');
      expect(result.stroke).toEqual('pink');
      expect(result.strokeWidth).toEqual(20);
      expect(result.opacity).toEqual(0.123);
    });
  });

  describe('buildPenPath()', () => {
    let pathObject;

    beforeEach(() => {
      pathObject = {
        type: 'path',
        groupType: AnnotationGroupType.pen,
      };
    });

    it('should set strokeWidth from options', () => {
      const options = {
        strokeWidth: 15,
      };
      const result = objectFactory.buildPenPath(pathObject, options);

      expect(result.strokeWidth).toEqual(15);
    });

    it('should set baseStroke as options.highlighterStroke', () => {
      const options = {
        baseStroke: '#abc',
      };
      const result = objectFactory.buildPenPath(pathObject, options);

      expect((result as any).baseStroke).toEqual(options.baseStroke);
    });

    it('should set baseStroke as default options.baseStroke', () => {
      jest
        .spyOn(annotationStylesApi, 'activeStyle')
        .mockImplementation(signal({ lineColor: 'pink', linePattern: LinePatternType.Solid } as Style));
      const options = {
        highlighterStroke: null,
      };
      const result = objectFactory.buildPenPath(pathObject, options);

      expect((result as any).baseStroke).toEqual('pink');
    });
  });

  describe('getIndexedValue()', () => {
    describe('if ActiveTool.properties.label is NOT defined', () => {
      it('it should use given label', () => {
        const groupType = AnnotationGroupType.manualCountTakeoff;
        ActiveCanvas.canvas = {
          getObjects: () => [
            { groupType, label: 'Test Label 1' },
            { groupType, label: 'Test Label 2' },
            { groupType, label: 'Not Test Label 3' },
            { groupType: 'not' + groupType, label: 'Test Label 3' },
            { groupType, label: 'Test Label 4' },
          ],
        } as any;

        const result = objectFactory.getIndexedValue('Test Label', 'label', groupType);

        expect(result).toBe('Test Label 3');
      });

      it('should avoid existing label in an unordered array', () => {
        const groupType = AnnotationGroupType.manualCountTakeoff;
        ActiveCanvas.canvas = {
          getObjects: () => [
            { groupType, label: 'Test Label 1' },
            { groupType, label: 'Test Label 3' },
            { groupType, label: 'Test Label 2' },
          ],
        } as any;

        const result = objectFactory.getIndexedValue('Test Label', 'label', groupType);

        expect(result).toBe('Test Label 4');
      });

      it('should avoid existing label in an array of non-unique labels', () => {
        const groupType = AnnotationGroupType.manualCountTakeoff;
        ActiveCanvas.canvas = {
          getObjects: () => [
            { groupType, label: 'Test Label 1' },
            { groupType, label: 'Test Label 1' },
            { groupType, label: 'Test Label 2' },
          ],
        } as any;

        const result = objectFactory.getIndexedValue('Test Label', 'label', groupType);

        expect(result).toBe('Test Label 3');
      });

      it('should avoid existing workspace by id', () => {
        const groupType = AnnotationGroupType.manualCountTakeoff;
        ActiveCanvas.canvas = {
          getObjects: () => [
            { id: 'id_1', groupType, label: 'Test Label 1' },
            { id: 'id_2', groupType, label: 'Test Label 2' },
          ],
        } as any;

        const result = objectFactory.getIndexedValue('Test Label', 'label', groupType, 'id_1');

        expect(result).toBe('Test Label 1');
      });
    });
  });

  describe('buildCircle', () => {
    it('should include item description if it is defined for the takeoff in progress', () => {
      const takeoffInProgressSpy = jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress');
      {
        takeoffInProgressSpy.mockReturnValue(undefined);
        const circle = objectFactory.buildCircle({}, 11, 12) as FabricManualCountTakeoffAnnotation;
        expect(circle.description).toBeUndefined();
      }

      {
        takeoffInProgressSpy.mockReturnValue({ itemDescription: undefined } as TakeoffInProgress);
        const circle = objectFactory.buildCircle({}, 11, 12) as FabricManualCountTakeoffAnnotation;
        expect(circle.description).toBeUndefined();
      }

      {
        takeoffInProgressSpy.mockReturnValue({ itemDescription: 'test description' } as TakeoffInProgress);
        const circle = objectFactory.buildCircle({}, 11, 12) as FabricManualCountTakeoffAnnotation;
        expect(circle.description).toBe('test description');
      }
    });

    it('should include custom description if it is defined in active style', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue(undefined);
      jest
        .spyOn(annotationStylesApi, 'activeStyle')
        .mockImplementation(
          signal({ annotationDescription: 'test-description', linePattern: LinePatternType.Solid } as Style)
        );
      const circle = objectFactory.buildCircle({}, 11, 12) as FabricManualCountTakeoffAnnotation;
      expect(circle.customDescription).toBe('test-description');
    });
  });

  describe('buildCircleForReview', () => {
    it('should set strokeWidth = 4 when it is > 4 in options', () => {
      const options = {
        strokeWidth: 5,
      };
      const result = objectFactory.buildCircleForReview(options, 10, 10, 10);

      expect(result.strokeWidth).toEqual(4);
    });

    it('should set minimum radius if given diameter is 0', () => {
      const result = objectFactory.buildCircleForReview({}, 10, 10, 0);
      expect(result.radius).toEqual(4);
    });

    it('should set radius based on given diameter is valid', () => {
      const result = objectFactory.buildCircleForReview({}, 10, 10, 30);
      expect(result.radius).toEqual(15);
    });
  });

  describe('elevationValue', () => {
    it('should get the elevation value if elevation is enabled', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'isElevationEnabled').mockImplementation(signal(true));
      jest.spyOn(sharedGraphicalTakeoffFacade, 'adderOrElevationValue').mockImplementation(signal(10));

      const result = objectFactory.buildCircle({}, 11, 12) as FabricLengthTakeoffCircleAnnotation;

      expect(result.elevation).toBe(10);
    });

    it('should set the elevation value with 0 if elevation is not enabled', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'isElevationEnabled').mockImplementation(signal(false));
      jest.spyOn(sharedGraphicalTakeoffFacade, 'adderOrElevationValue').mockImplementation(signal(10));

      const result = objectFactory.buildCircle({}, 11, 12) as FabricLengthTakeoffCircleAnnotation;

      expect(result.elevation).toBe(0);
    });
  });

  describe('buildAvoidanceArea()', () => {
    beforeEach(() => {
      fabric.AvoidanceArea = function (points: { x: number; y: number }[], properties) {
        return Object.assign({}, properties, {
          type: AnnotationType.avoidanceArea,
          groupType: AnnotationGroupType.avoidanceArea,
          points,
        });
      } as any;
    });

    it('should set custom customDescription for avoidance area', () => {
      const options = {};
      const points = [
        { x: 1, y: 2 },
        { x: 3, y: 4 },
        { x: 5, y: 6 },
      ];

      jest.spyOn(objectFactory, 'getIndexedValue').mockReturnValue('Avoidance Area 1');

      const result = objectFactory.buildAvoidanceArea(options, points);

      expect(result.groupType).toEqual(AnnotationGroupType.avoidanceArea);
      expect(result.type).toEqual(AnnotationType.avoidanceArea);
      expect(result.customDescription).toEqual('Avoidance Area 1');
    });

    it('should set points for avoidance area', () => {
      const options = {};
      const points = [
        { x: 1, y: 2 },
        { x: 3, y: 4 },
        { x: 5, y: 6 },
      ];

      const result = objectFactory.buildAvoidanceArea(options, points);

      expect(result.groupType).toEqual(AnnotationGroupType.avoidanceArea);
      expect(result.type).toEqual(AnnotationType.avoidanceArea);
      expect(result.points).toEqual(points);
    });
  });
});
