import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import {
  ConnectableLine,
  FabricLengthTakeoffCircleAnnotation,
  FabricObject,
  FabricPathwayAnnotation,
  FabricPathwayCircleAnnotation,
  FabricPathwayLineAnnotation,
  ObjectConnection,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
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
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;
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
    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
      get canvasSettings$() {
        return mockGraphicalTakeoffSettingsSubject.asObservable();
      },
      get userCompanySettings() {
        return signal({});
      },
    });
    spyOnAllFunctions(sharedUserCompanySettingsApi);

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
        { provide: SharedUserCompanySettingsApi, useValue: sharedUserCompanySettingsApi },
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

      const connectedLine = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'gid',
        extension: { canvas },
      });
      annotationOutlineManager.create([connectedLine]);
      expect(annotationOutlineBuilder.build).not.toHaveBeenCalled();
    });

    it('should create outline for circles of connectedLine', function (done) {
      mockGraphicalTakeoffSettingsSubject.next({
        showOutline: true,
      });
      const canvas = ActiveCanvas.canvas;
      const connectedLine = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'gid',
        extension: { canvas },
      });
      const firstCircle = connectedLine[0] as FabricLengthTakeoffCircleAnnotation;
      const secondCircle = connectedLine[2] as FabricLengthTakeoffCircleAnnotation;

      firstCircle.left = 11;
      firstCircle.top = 22;
      firstCircle.radius = 3;
      firstCircle.strokeWidth = 4;
      secondCircle.left = 33;
      secondCircle.top = 44;
      secondCircle.radius = 5;
      secondCircle.strokeWidth = 6;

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
      const connectedLine = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, {
        groupId: 'gid',
        extension: { canvas },
      });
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
      const connectedLine = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(5, {
        groupId: 'gid',
        extension: { canvas },
      });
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

    it('should create outline for circles of pathway', function (done) {
      mockGraphicalTakeoffSettingsSubject.next({
        showOutline: true,
      });
      const canvas = ActiveCanvas.canvas;
      const pathway = AnnotationsHelper.generateFabricAnnotations_pathway(2, {
        groupId: 'gid',
        extension: { canvas },
      });
      const line = pathway[1] as FabricPathwayLineAnnotation;
      line.strokeWidth = 8;

      jest.spyOn(annotationOutlineBuilder, 'build').mockImplementationOnce((objectsToOutline, paramCanvas) => {
        expect(objectsToOutline.length).toBe(2);
        expect(objectsToOutline).toEqual([
          {
            x: 10,
            y: 20,
            width: 6,
          },
          {
            x: 10,
            y: 20,
            width: 6,
          },
        ]);
        expect(paramCanvas).toBe(canvas);
        done();
        return undefined;
      });

      annotationOutlineManager.create([pathway]);

      expect(annotationOutlineBuilder.build).toHaveBeenCalled();
    });

    fit('should create outline for multiple sections when a point has multiple start connections', function (done) {
      mockGraphicalTakeoffSettingsSubject.next({
        showOutline: true,
      });

      const canvas = FabricCanvasMock.getCanvas();

      const line1 = {
        id: 'line-id-1',
        groupId: 'pathway-group-id',
        groupType: AnnotationGroupType.pathway,
        type: AnnotationType.line,
        left: 10,
        top: 20,
        strokeWidth: 8,
      } as FabricPathwayLineAnnotation;
      const line2 = {
        id: 'line-id-2',
        groupId: 'pathway-group-id',
        groupType: AnnotationGroupType.pathway,
        type: AnnotationType.line,
        left: 10,
        top: 20,
        strokeWidth: 8,
      } as FabricPathwayLineAnnotation;

      const pathway = [
        {
          id: 'circle-id-1',
          groupId: 'pathway-group-id',
          groupType: AnnotationGroupType.pathway,
          type: AnnotationType.circle,
          connections: [
            { attach: 'start', line: line1 } as ObjectConnection<FabricObject & ConnectableLine>,
            { attach: 'start', line: line2 } as ObjectConnection<FabricObject & ConnectableLine>,
          ],
          left: 10,
          top: 20,
        } as FabricPathwayCircleAnnotation,
        line1,
        {
          id: 'circle-id-2',
          groupId: 'pathway-group-id',
          groupType: AnnotationGroupType.pathway,
          type: AnnotationType.circle,
          connections: [{ attach: 'end', line: line1 } as ObjectConnection<FabricObject & ConnectableLine>],
          left: 10,
          top: 20,
        } as FabricPathwayCircleAnnotation,
        line2,
        {
          id: 'circle-id-3',
          groupId: 'pathway-group-id',
          groupType: AnnotationGroupType.pathway,
          type: AnnotationType.circle,
          connections: [{ attach: 'end', line: line2 } as ObjectConnection<FabricObject & ConnectableLine>],
          left: 10,
          top: 20,
        } as FabricPathwayCircleAnnotation,
      ] as FabricPathwayAnnotation[];
      pathway.forEach((obj) => (obj.canvas = canvas));

      jest.spyOn(annotationOutlineBuilder, 'build').mockImplementationOnce((objectsToOutline, paramCanvas) => {
        expect(objectsToOutline.length).toBe(2);
        expect(objectsToOutline).toEqual([
          {
            x: 10,
            y: 20,
            width: 6,
          },
          {
            x: 10,
            y: 20,
            width: 6,
          },
        ]);
        expect(paramCanvas).toBe(canvas);
        done();
        return undefined;
      });

      annotationOutlineManager.create([pathway]);

      // one point in the pathway with 2 start connections should create 2 outlines
      expect(annotationOutlineBuilder.build).toHaveBeenCalledTimes(2);
    });
  });

  describe('clear', () => {
    it('should call clear', () => {
      const canvas = ActiveCanvas.canvas;
      const connectedLine = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'gid',
        extension: { canvas },
      });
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
