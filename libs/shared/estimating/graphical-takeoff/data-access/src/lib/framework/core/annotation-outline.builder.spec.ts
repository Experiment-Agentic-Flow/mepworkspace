import { TestBed } from '@angular/core/testing';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { StateService } from '../../application-services/state.service';
import AnnotationOutlineBuilder from './annotation-outline.builder';
import ActiveCanvas from '../+state/active-canvas'; //dependency hell

describe('AnnotationOutlineBuilder', () => {
  let annotationOutlineBuilder: AnnotationOutlineBuilder;
  let spies;
  let stateService: StateService;

  beforeEach(() => {
    stateService = MockService(StateService, {
      canvasSettings$: new BehaviorSubject({ showOutline: true } as CanvasSettings),
    });

    spies = {
      AnnotationOutline: {
        initialize: jest.fn().mockName('AnnotationOutline.initialize'),
      },
    };

    fabric.AnnotationOutline = function () {
      this.initialize = spies.AnnotationOutline.initialize;
    } as any;

    annotationOutlineBuilder = TestBed.configureTestingModule({
      providers: [{ provide: StateService, useValue: stateService }],
    }).inject(AnnotationOutlineBuilder);
  });

  describe('build', () => {
    it('should build', () => {
      const objects = <any>[
        {
          x: 0,
          y: 0,
          width: 10,
        },
        {
          x: 0,
          y: 100,
          width: 10,
        },
        {
          x: 100,
          y: 100,
          width: 10,
        },
      ];
      const canvas = FabricCanvasMock.getCanvas();
      const outline = annotationOutlineBuilder.build(objects, canvas);

      expect(outline.initialize).toHaveBeenCalled();
      const points = (outline.initialize = jest.spyOn(outline, 'initialize').mock.lastCall[0]);
      assertPoints(points, [
        [10, -10],
        [10, 90],
        [110, 90],
        [110, 110],
        [-10, 110],
        [-10, -10],
      ]);
    });

    it('should not build when there is no points', () => {
      const objects = null;
      const canvas = FabricCanvasMock.getCanvas();
      const result = annotationOutlineBuilder.build(objects, canvas);

      expect(result).toBeNull();
    });
  });

  describe('buildOutlineForAnnotation()', () => {
    it('should no build outline if no canvas', () => {
      const outline = annotationOutlineBuilder.buildOutlineForAnnotation({} as fabric.Object, undefined);

      expect(outline).toBeNull();
    });

    it('should no build outline if no annotation', () => {
      const canvas = FabricCanvasMock.getCanvas();
      const outline = annotationOutlineBuilder.buildOutlineForAnnotation(undefined as fabric.Object, canvas);

      expect(outline).toBeNull();
    });

    it('should no build outline if annotation has no coords', () => {
      const canvas = FabricCanvasMock.getCanvas();
      const annotation = {
        calcACoords: jest.fn().mockName('fabric.Object.calcACoords').mockReturnValue(undefined),
      } as any as fabric.Object;

      const outline = annotationOutlineBuilder.buildOutlineForAnnotation(annotation, canvas);

      expect(outline).toBeNull();
    });

    it('should build outline for annotation ', () => {
      const canvas = FabricCanvasMock.getCanvas();
      const annotation = {
        calcACoords: jest
          .fn()
          .mockName('fabric.Object.calcACoords')
          .mockReturnValue({
            tl: { x: 10, y: 10 },
            tr: { x: 20, y: 10 },
            br: { x: 20, y: 20 },
            bl: { x: 10, y: 20 },
          }),
      } as any as fabric.Object;

      const outline = annotationOutlineBuilder.buildOutlineForAnnotation(annotation, canvas);

      expect(outline.initialize).toHaveBeenCalled();
      const points = (outline.initialize = jest.spyOn(outline, 'initialize').mock.lastCall[0]);
      assertPoints(points, [
        [10, 10],
        [20, 10],
        [20, 20],
        [10, 20],
      ]);
    });
  });

  function assertPoints(expected, actual) {
    expect(Array.isArray(expected)).toBe(true);
    expect(expected.length).toBe(actual.length);
    expected.forEach((expectedPoint, i) => {
      const actualPoint = actual[i];
      expect(expectedPoint.x).toBeCloseTo(actualPoint[0]);
      expect(expectedPoint.y).toBeCloseTo(actualPoint[1]);
    });
  }
});
