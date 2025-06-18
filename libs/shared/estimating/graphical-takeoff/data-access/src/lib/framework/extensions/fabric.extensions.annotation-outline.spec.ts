import { signal } from '@angular/core';
import { fakeAsync, TestBed } from '@angular/core/testing';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { FabricExtensionsAnnotationOutline } from './fabric.extensions.annotation-outline';

describe('fabricExtensionsAnnotationOutline', () => {
  let fabricExtensionsAnnotationOutline: FabricExtensionsAnnotationOutline;
  let sharedGraphicalTakeoffSettingsApi: SharedGraphicalTakeoffSettingsApi;

  beforeEach(() => {
    sharedGraphicalTakeoffSettingsApi = MockService(SharedGraphicalTakeoffSettingsApi, {
      get canvasSettings$() {
        return of({
          outlineColor: 'rgba(0, 255, 0, 0.5)',
          strokeWidth: 2,
        } as CanvasSettings);
      },
      get graphicalTakeoffSettings() {
        return signal({});
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffSettingsApi);

    fabricExtensionsAnnotationOutline = TestBed.configureTestingModule({
      providers: [{ provide: SharedGraphicalTakeoffSettingsApi, useValue: sharedGraphicalTakeoffSettingsApi }],
    }).inject(FabricExtensionsAnnotationOutline);

    fabricExtensionsAnnotationOutline.initializeExtension(true);
  });

  describe('initialize', () => {
    it('should define fabric.AnnotationOutline', () => {
      expect(fabric.AnnotationOutline).toBeDefined();
    });

    it('should call initialize with given points', () => {
      const points = <any>[
        { x: 0, y: 1 },
        { x: 2, y: 3 },
        { x: 4, y: 5 },
        { x: 6, y: 7 },
      ];

      const outline = new fabric.AnnotationOutline();
      outline.initialize(points);
      expect(outline.points).toEqual(points);
    });

    it('should init with given points', function () {
      const points = <any>[
        { x: 0, y: 1 },
        { x: 2, y: 3 },
        { x: 4, y: 5 },
        { x: 6, y: 7 },
      ];
      const outline = new fabric.AnnotationOutline();

      expect(outline).toBeDefined();

      outline.initialize(points);
      assertOutlineOptions(outline);
      expect(outline.points).toEqual(points);
    });

    function assertOutlineOptions(outline) {
      expect(outline.stroke).toBe('rgba(0, 255, 0, 0.5)');
      expect(outline.strokeWidth).toBe(2);
      expect(outline.fill).toBe('');
      expect(outline.strokeDashArray).toEqual([4, 4]);
      expect(outline.selectable).toBe(false);
    }
  });

  describe('render', () => {
    it('should scale strokeWidth with zoom', fakeAsync((done) => {
      const points = <any>[
        { x: 0, y: 1 },
        { x: 2, y: 3 },
        { x: 4, y: 5 },
        { x: 6, y: 7 },
      ];
      const outline = new fabric.AnnotationOutline();
      const canvas = FabricCanvasMock.getCanvas();
      canvas.renderOnAddRemove = false;
      canvas.add(outline);

      outline.initialize(points);
      outline.canvas = canvas;

      outline.dirty = false;
      jest.spyOn(canvas, 'getCanvasPanZoom').mockImplementation(() => <any>{ zoomValue: 10 });

      jest.spyOn(outline, 'callSuper').mockImplementation((methodName1) => {
        if (methodName1 !== 'render') {
          return;
        }

        expect(outline.strokeWidth).toBe(6 / 10);
        expect(outline.dirty).toBe(true);
        outline.dirty = false;
        jest.spyOn(outline, 'callSuper').mockImplementation((methodName2) => {
          if (methodName2 !== 'render') {
            return;
          }

          expect(outline.strokeWidth).toBe(6 / 10);
          expect(outline.dirty).toBe(false); // should still be false, because zoomValue was unchanged
          done();
        });
      });

      outline._render(<any>{});
      outline._render(<any>{});

      expect(outline.points).toEqual(points);
    }));
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe', () => {
      const unsubscribeSpy = jest.spyOn(fabricExtensionsAnnotationOutline.unsubscribe$, 'next');
      fabricExtensionsAnnotationOutline.ngOnDestroy();
      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });
});
