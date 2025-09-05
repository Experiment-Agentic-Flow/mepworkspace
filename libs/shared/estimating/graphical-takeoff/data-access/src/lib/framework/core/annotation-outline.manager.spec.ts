import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { FabricObject } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { StateService } from '../../application-services/state.service';
import AnnotationOutlineBuilder from './annotation-outline.builder';
import AnnotationOutlineManager from './annotation-outline.manager';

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
    };

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);
    annotationObjectInfo.getAbsoluteCoords = jest
      .fn()
      .mockReturnValue(spyResults.annotationObjectInfo.getAbsoluteCoords);

    annotationOutlineBuilder = MockService(AnnotationOutlineBuilder);
    jest.spyOn(annotationOutlineBuilder, 'build').mockImplementation();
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

    it('should create outline for circles of connectedLine', function (done) {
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

      jest.spyOn(annotationOutlineBuilder, 'build').mockImplementationOnce((objectsToOutline, paramCanvas) => {
        expect(objectsToOutline.length).toBe(2);
        expect(objectsToOutline).toEqual([outlinables[0], outlinables[1]]);
        expect(paramCanvas).toBe(canvas);
        done();
        return undefined;
      });

      annotationOutlineManager.create([connectedLine]);

      expect(annotationOutlineBuilder.build).toHaveBeenCalled();
    });

    it('should create outline for latest counted circle:  O------O       O', (done) => {
      const canvas = ActiveCanvas.canvas;
      const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(3, 'gid', { canvas });
      connectedLine[3].counted = false;

      jest
        .spyOn(annotationOutlineBuilder, 'build')
        //the first segment
        .mockImplementationOnce((objectsToOutline, paramCanvas) => {
          expect(objectsToOutline).toEqual([
            { x: 10, y: 20, width: 9 },
            { x: 10, y: 20, width: 9 },
          ]);
          expect(paramCanvas).toBe(canvas);
          return undefined;
        })
        //the separated circle
        .mockImplementationOnce((objectsToOutline, paramCanvas) => {
          expect(objectsToOutline).toEqual([{ x: 10, y: 20, width: 9 }]);
          expect(paramCanvas).toBe(canvas);
          done();
          return undefined;
        });

      annotationOutlineManager.create([connectedLine]);

      expect(annotationOutlineBuilder.build).toHaveBeenCalledTimes(2);
    });

    it('should create outline for a circle between 2 uncounted segment:  O------O      O       O-------O', (done) => {
      const canvas = ActiveCanvas.canvas;
      const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(5, 'gid', { canvas });
      connectedLine[3].counted = false;
      connectedLine[5].counted = false;

      jest
        .spyOn(annotationOutlineBuilder, 'build')
        //the first segment
        .mockImplementationOnce((objectsToOutline, paramCanvas) => {
          expect(objectsToOutline).toEqual([
            { x: 10, y: 20, width: 9 },
            { x: 10, y: 20, width: 9 },
          ]);
          expect(paramCanvas).toBe(canvas);
          return undefined;
        })
        //the separated circle
        .mockImplementationOnce((objectsToOutline, paramCanvas) => {
          expect(objectsToOutline).toEqual([{ x: 10, y: 20, width: 9 }]);
          expect(paramCanvas).toBe(canvas);
          return undefined;
        })
        //the second segment
        .mockImplementationOnce((objectsToOutline, paramCanvas) => {
          expect(objectsToOutline).toEqual([
            { x: 10, y: 20, width: 9 },
            { x: 10, y: 20, width: 9 },
          ]);
          expect(paramCanvas).toBe(canvas);
          done();
          return undefined;
        });

      annotationOutlineManager.create([connectedLine]);

      expect(annotationOutlineBuilder.build).toHaveBeenCalledTimes(3);
    });
  });

  describe('clear', () => {
    it('should call clear', () => {
      const canvas = ActiveCanvas.canvas;
      const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(2, 'gid', { canvas });
      const outline = {
        type: 'outline',
        canvas: canvas as any,
      } as fabric.AnnotationOutline;
      jest.spyOn(annotationOutlineBuilder, 'build').mockReturnValue(outline);

      annotationOutlineManager.create([connectedLine]);
      expect(canvas.remove).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();

      annotationOutlineManager.clear();
      expect(canvas.remove).toHaveBeenCalledWith(outline);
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
