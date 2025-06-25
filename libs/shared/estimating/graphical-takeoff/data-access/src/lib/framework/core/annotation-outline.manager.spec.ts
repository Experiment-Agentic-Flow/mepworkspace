import { TestBed } from '@angular/core/testing';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { StateService } from '../../application-services/state.service';
import AnnotationOutlineBuilder from './annotation-outline.builder';
import AnnotationOutlineManager from './annotation-outline.manager';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { signal } from '@angular/core';

describe('AnnotationOutlineManager', () => {
  let annotationOutlineManager: AnnotationOutlineManager;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationOutlineBuilder: AnnotationOutlineBuilder;
  let mockGraphicalTakeoffSettingsSubject: BehaviorSubject<any>;
  let sharedGraphicalTakeoffSettingsApi: SharedGraphicalTakeoffSettingsApi;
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
    annotationObjectInfo.getAbsoluteCoords = jest
      .fn()
      .mockReturnValue(spyResults.annotationObjectInfo.getAbsoluteCoords);

    annotationOutlineBuilder = MockService(AnnotationOutlineBuilder);
    spyOnAllFunctions(annotationOutlineBuilder);
    annotationOutlineBuilder.build = jest.fn().mockImplementation(() => spyResults.annotationOutlineBuilder.build);
    mockGraphicalTakeoffSettingsSubject = new BehaviorSubject<any>({ showOutline: true });
    sharedGraphicalTakeoffSettingsApi = MockService(SharedGraphicalTakeoffSettingsApi, {
      get canvasSettings$() {
        return mockGraphicalTakeoffSettingsSubject.asObservable();
      },
      get graphicalTakeoffSettings() {
        return signal({});
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffSettingsApi);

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
        { provide: SharedGraphicalTakeoffSettingsApi, useValue: sharedGraphicalTakeoffSettingsApi },
      ],
    }).inject(AnnotationOutlineManager);
  });

  describe('create', () => {
    it('should call clear', () => {
      const clearSpy = jest.spyOn(annotationOutlineManager, 'clear');
      annotationOutlineManager.create(<any>{});
      expect(clearSpy).toHaveBeenCalled();
    });

    it('should not create outline if not given a valid array', () => {
      annotationOutlineManager.create(null);
      expect(annotationOutlineBuilder.build).not.toHaveBeenCalled();
    });
    //
    it('should not create outline if user settings showOutline is false', () => {
      const canvas = ActiveCanvas.canvas;
      mockGraphicalTakeoffSettingsSubject.next({
        showOutline: false,
      });

      const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(2, 'gid', { canvas });
      annotationOutlineManager.create([connectedLine]);
      expect(annotationOutlineBuilder.build).not.toHaveBeenCalled();
    });

    it('should create outline for circles of connectedLine', function () {
      mockGraphicalTakeoffSettingsSubject.next({
        showOutline: true,
      });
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
      const args = jest.spyOn(annotationOutlineBuilder, 'build').mock.lastCall as any;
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

      annotationOutlineBuilder.buildOutlineForAnnotation = jest.fn().mockReturnValue({
        type: 'outline',
      } as fabric.AnnotationOutline);

      annotationOutlineManager.create([connectedLine]);

      expect(annotationOutlineBuilder.buildOutlineForAnnotation).toHaveBeenCalledTimes(1);
      expect(annotationOutlineBuilder.buildOutlineForAnnotation).toHaveBeenCalledWith(connectedLine[4], canvas);
      expect(annotationOutlineBuilder.build).toHaveBeenCalledTimes(1);
      expect(annotationOutlineBuilder.build).toHaveBeenCalledWith([{ x: 10, y: 20, width: 9 }], canvas);
    });

    it('should create outline for a circle between 2 uncounted segment:  O------O      O       O-------O', () => {
      const canvas = ActiveCanvas.canvas;
      const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(5, 'gid', { canvas });
      connectedLine[3].counted = false;
      connectedLine[5].counted = false;

      annotationOutlineBuilder.buildOutlineForAnnotation = jest.fn().mockReturnValue({
        type: 'outline',
      } as fabric.AnnotationOutline);

      annotationOutlineManager.create([connectedLine]);
      expect(annotationOutlineBuilder.buildOutlineForAnnotation).toHaveBeenCalledExactlyOnceWith(
        connectedLine[4],
        canvas
      );
      expect(annotationOutlineBuilder.build).toHaveBeenCalledTimes(2);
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

      canvas.remove = jest.fn().mockClear();
      canvas.requestRenderAll = jest.fn().mockClear();

      annotationOutlineManager.clear();
      expect(canvas.remove).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe', () => {
      const annotationOutlineManager = TestBed.inject(AnnotationOutlineManager);
      const unsubscribeSpy = jest.spyOn(annotationOutlineManager.unsubscribe$, 'next');

      annotationOutlineManager.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });
});
