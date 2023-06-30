import { TestBed } from '@angular/core/testing';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import { StateService } from '../../application-services/state.service';
import AnnotationOutlineBuilder from './annotation-outline.builder';
import AnnotationOutlineManager from './annotation-outline.manager';

describe('AnnotationOutlineManager', () => {
  let annotationOutlineManager: AnnotationOutlineManager;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationOutlineBuilder: AnnotationOutlineBuilder;
  let stateService: StateService;
  let spyResults;

  beforeEach(() => {
    spyResults = {
      annotationObjectInfo: {
        getAbsoluteCoords: { left: 10, top: 20 },
      },
      annotationOutlineBuilder: {
        annotationOutlineObj: <any>{},
        build: {},
      },
    };

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);
    (annotationObjectInfo.getAbsoluteCoords as jasmine.Spy).and.returnValue(
      spyResults.annotationObjectInfo.getAbsoluteCoords
    );

    annotationOutlineBuilder = MockService(AnnotationOutlineBuilder);
    spyOnAllFunctions(annotationOutlineBuilder);
    (annotationOutlineBuilder.build as jasmine.Spy).and.callFake(() => spyResults.annotationOutlineBuilder.build);

    stateService = MockService(StateService, {
      canvasSettings$: new BehaviorSubject({ showOutline: true } as CanvasSettings),
    });

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    annotationOutlineManager = TestBed.configureTestingModule({
      providers: [
        {
          provide: AnnotationObjectInfo,
          useValue: annotationObjectInfo,
        },
        {
          provide: AnnotationOutlineBuilder,
          useValue: annotationOutlineBuilder,
        },
        {
          provide: StateService,
          useValue: stateService,
        },
      ],
    }).inject(AnnotationOutlineManager);
  });

  describe('create', () => {
    it('should call clear', () => {
      const clearSpy = spyOn(annotationOutlineManager, 'clear');
      annotationOutlineManager.create(<any>{});
      expect(clearSpy).toHaveBeenCalled();
    });

    it('should not create outline if not given a valid array', () => {
      annotationOutlineManager.create(null);
      expect(annotationOutlineBuilder.build).not.toHaveBeenCalled();
    });

    it('should not create outline if user settings showOutline is false', () => {
      const canvas = ActiveCanvas.canvas;
      (stateService.canvasSettings$ as BehaviorSubject<any>).next({ showOutline: false });

      const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(2, 'gid', { canvas });
      annotationOutlineManager.create([connectedLine]);
      expect(annotationOutlineBuilder.build).not.toHaveBeenCalled();
    });

    it('should create outline for circles of connectedLine', function () {
      (stateService.canvasSettings$ as BehaviorSubject<any>).next({ showOutline: true });
      const canvas = ActiveCanvas.canvas;
      const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(2, 'gid', { canvas });

      connectedLine[0].left = 11;
      connectedLine[0].top = 22;
      connectedLine[0].radius = 3;
      connectedLine[0].strokeWidth = 4;
      connectedLine[2].left = 33;
      connectedLine[2].top = 44;
      connectedLine[2].radius = 5;
      connectedLine[2].strokeWidth = 6;

      annotationOutlineManager.create([connectedLine]);

      const outlinables = [
        {
          x: 10,
          y: 20,
          width: 5,
        },
        {
          x: 10,
          y: 20,
          width: 8,
        },
      ];
      expect(annotationOutlineBuilder.build).toHaveBeenCalled();
      const args = (annotationOutlineBuilder.build as jasmine.Spy).calls.mostRecent().args;
      expect(Array.isArray(args[0])).toBe(true);
      expect(args[0].length).toBe(2);
      expect(args[0][0]).toEqual(outlinables[0]);
      expect(args[0][1]).toEqual(outlinables[1]);
      expect(args[1]).toBe(canvas);
    });

    it('should create outline for latest counted circle:  O------O       O', () => {
      const canvas = ActiveCanvas.canvas;
      const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(3, 'gid', { canvas });
      connectedLine[3].counted = false;

      (annotationOutlineBuilder.buildOutlineForAnnotation as jasmine.Spy).and.returnValue({
        type: 'outline',
      } as fabric.AnnotationOutline);

      annotationOutlineManager.create([connectedLine]);

      expect(annotationOutlineBuilder.buildOutlineForAnnotation).toHaveBeenCalledOnceWith(connectedLine[4], canvas);
      expect(annotationOutlineBuilder.build).toHaveBeenCalledOnceWith([{ x: 10, y: 20, width: 9 }], canvas);
    });

    it('should create outline for a circle between 2 uncounted segment:  O------O      O       O-------O', () => {
      const canvas = ActiveCanvas.canvas;
      const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(5, 'gid', { canvas });
      connectedLine[3].counted = false;
      connectedLine[5].counted = false;

      (annotationOutlineBuilder.buildOutlineForAnnotation as jasmine.Spy).and.returnValue({
        type: 'outline',
      } as fabric.AnnotationOutline);

      annotationOutlineManager.create([connectedLine]);

      expect(annotationOutlineBuilder.buildOutlineForAnnotation).toHaveBeenCalledOnceWith(connectedLine[4], canvas);
      expect(annotationOutlineBuilder.build).toHaveBeenCalledTimes(2)
    });
  });

  describe('clear', () => {
    it('should call clear', () => {
      const canvas = ActiveCanvas.canvas;
      const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(2, 'gid', { canvas });
      spyResults.annotationOutlineBuilder.build = { canvas };

      annotationOutlineManager.create([connectedLine]);
      expect(canvas.remove).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();

      annotationOutlineManager.clear();
      expect(canvas.remove).toHaveBeenCalledWith(spyResults.annotationOutlineBuilder.build);
      expect(canvas.requestRenderAll).toHaveBeenCalledWith();

      (canvas.remove as jasmine.Spy).calls.reset();
      (canvas.requestRenderAll as jasmine.Spy).calls.reset();

      annotationOutlineManager.clear();
      expect(canvas.remove).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe', () => {
      const annotationOutlineManager = TestBed.inject(AnnotationOutlineManager);
      const unsubscribeSpy = spyOn(annotationOutlineManager.unsubscribe$, 'next');

      annotationOutlineManager.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });
});
