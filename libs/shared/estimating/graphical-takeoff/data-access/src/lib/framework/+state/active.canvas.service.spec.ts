import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasTool, MultiPageRunInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { combineLatest, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { MODES } from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import { ActiveCanvasService } from './active.canvas.service';

describe('ActiveCanvasService', () => {
  let activeCanvasService: ActiveCanvasService;
  beforeEach(() => {
    spyOn(CallbackInvoker, 'invokeDeleteAnnotationCallBack');

    activeCanvasService = TestBed.inject(ActiveCanvasService);
  });

  describe('setPolarMode()', () => {
    [true, false].forEach((value) => {
      it(`should set the polar mode state to ${value}`, () => {
        activeCanvasService.setPolarMode(value);

        activeCanvasService.polarMode$.subscribe((item) => {
          expect(item).toBe(value);
        });
      });
    });
  });

  describe('setDrawingCompareMode()', () => {
    [true, false].forEach((value) => {
      it(`should set the drawing compare mode state to ${value}`, () => {
        activeCanvasService.setDrawingCompareMode(value);

        activeCanvasService.drawingCompareMode$.subscribe((item) => {
          expect(item).toBe(value);
        });
      });
    });
  });

  describe('setPointText()', () => {
    [true, false].forEach((value) => {
      it(`should set the setPointText state to ${value}`, () => {
        activeCanvasService.setPointText(value);

        activeCanvasService.pointText$.subscribe((item) => {
          expect(item).toBe(value);
        });
      });
    });
  });

  describe('setAnnotationMode()', () => {
    [MODES.crosshair, MODES.pan, MODES.select].forEach((value) => {
      it(`should set the annotation mode to ${value}`, () => {
        spyOn(activeCanvasService.annotationMode, 'next');

        activeCanvasService.setAnnotationMode(value);

        expect(activeCanvasService.annotationMode.next).toHaveBeenCalledWith(value);
      });
    });
  });

  describe('setActiveTool()', () => {
    [{ name: '' } as CanvasTool, { name: '__TEST__' }].forEach((value) => {
      it(`should set the active tool to ${value}`, () => {
        spyOn(activeCanvasService.activeTool$, 'next');

        activeCanvasService.setActiveTool(value);

        expect(activeCanvasService.activeTool$.next).toHaveBeenCalledWith(value);
      });
    });
  });

  describe('reviewOnDrawingInProgress()', () => {
    [true, false].forEach((value) => {
      it(`should set review on drawing in progress to ${value}`, () => {
        activeCanvasService.setReviewOnDrawingInProgress(value);

        expect(activeCanvasService.isReviewOnDrawingInProgress).toEqual(value);
      });
    });
  });

  describe('setSecondarySearchAreaInProgress()', () => {
    [true, false].forEach((value) => {
      it(`should set secondary search area in progress to ${value}`, () => {
        activeCanvasService.setSecondarySearchAreaInProgress(value);

        expect(activeCanvasService.isSecondarySearchAreaInProgress).toEqual(value);
      });
    });
  });

  describe('toggleCrosshair()', () => {
    [true, false].forEach((value) => {
      it(`should set crosshair enabled status ${value}`, () => {
        activeCanvasService.toggleCrosshair(value);
        expect(activeCanvasService.isCrossHairEnabled).toEqual(value);
      });
    });
  });

  describe('toggleAnnotations()', () => {
    [true, false].forEach((value) => {
      it(`should set toggleAnnotations status to ${value}`, () => {
        activeCanvasService.toggleAnnotations(value);
        expect(activeCanvasService.hideAnnotations).toEqual(value);
      });
    });
  });

  describe('setAnyAnnotationsLoaded()', () => {
    [true, false].forEach((value) => {
      it(`should set the setAnyAnnotationsLoaded state to ${value}`, (done) => {
        activeCanvasService.setAnyAnnotationsLoaded(value);

        activeCanvasService.areAnyAnnotationsLoaded$.pipe(take(1)).subscribe((item) => {
          expect(item).toBe(value);
          done();
        });
      });
    });
  });

  describe('setLoadedDrawingId()', () => {
    [null, 'drawingId'].forEach((value) => {
      it(`should set the loadedDrawingId state to ${value}`, (done) => {
        activeCanvasService.setLoadedDrawingId(value);

        activeCanvasService.loadedDrawingId$.pipe(take(1)).subscribe((item) => {
          expect(item).toBe(value);
          done();
        });
      });
    });
  });

  describe('emitLoadAnnotationsRequested()', () => {
    it(`should emit load annotations requested`, (done) => {
      activeCanvasService.loadAnnotationsRequested$.pipe(take(1)).subscribe((item) => {
        expect(item).toBe(undefined);
        done();
      });

      activeCanvasService.emitLoadAnnotationsRequested();
    });
  });

  describe('takeoff editing', () => {
    it('takeoff editing should be enabled by default', (done) => {
      activeCanvasService.takeoffEditingDisabled$.pipe(take(1)).subscribe((value) => {
        expect(value).toBe(false);
        done();
      });
      expect(activeCanvasService.takeoffEditingEnabled).toBe(true);
    });

    it('disableTakeoffEditing() should disable takeoff editing', (done) => {
      activeCanvasService.disableTakeoffEditing();

      activeCanvasService.takeoffEditingDisabled$.pipe(take(1)).subscribe((value) => {
        expect(value).toBe(true);
        done();
      });
      expect(activeCanvasService.takeoffEditingEnabled).toBe(false);
    });

    it('enableCanvas() should reenable takeoff editing', (done) => {
      activeCanvasService.disableTakeoffEditing();

      activeCanvasService.enableTakeoffEditing();

      activeCanvasService.takeoffEditingDisabled$.pipe(take(1)).subscribe((value) => {
        expect(value).toBe(false);
        done();
      });
      expect(activeCanvasService.takeoffEditingEnabled).toBe(true);
    });
  });

  describe('setting multi page run information', () => {
    it('multiPageRunInprogress should be disabled by default', (done) => {
      combineLatest([activeCanvasService.multiPageRunInprogress$, activeCanvasService.currentMultiPageRunInfo$])
        .pipe(take(1))
        .subscribe(([multiPageRunInProgress, multiPageRunInfo]) => {
          expect(multiPageRunInProgress).toBe(false);
          expect(multiPageRunInfo).toBe(null);
          done();
        });
    });

    it('setMultiPageRunInfo() should set multi page run information', (done) => {
      activeCanvasService.setMultiPageRunInfo({ revisionId: 'drawing-id-1' } as MultiPageRunInfo);

      combineLatest([activeCanvasService.multiPageRunInprogress$, activeCanvasService.currentMultiPageRunInfo$])
        .pipe(take(1))
        .subscribe(([multiPageRunInProgress, multiPageRunInfo]) => {
          expect(multiPageRunInProgress).toBe(true);
          expect(multiPageRunInfo).toEqual({ revisionId: 'drawing-id-1' } as MultiPageRunInfo);
          done();
        });
    });

    it('clearMultiPageRunInfo() should remove multi page run information', (done) => {
      activeCanvasService.setMultiPageRunInfo({ revisionId: 'drawing-id-1' } as MultiPageRunInfo);

      activeCanvasService.clearMultiPageRunInfo();

      combineLatest([activeCanvasService.multiPageRunInprogress$, activeCanvasService.currentMultiPageRunInfo$])
        .pipe(take(1))
        .subscribe(([multiPageRunInProgress, multiPageRunInfo]) => {
          expect(multiPageRunInProgress).toBe(false);
          expect(multiPageRunInfo).toBe(null);
          done();
        });
    });
  });

  describe('cancelRun', () => {
    [true, false].forEach((isExternal) => {
      it(`should emit cancelRun with isExternal = ${isExternal} `, () => {
        const spyCancelRunNext = spyOn(activeCanvasService.cancelRun$, 'next');

        activeCanvasService.cancelRun(isExternal);

        expect(spyCancelRunNext).toHaveBeenCalledWith(isExternal);
      });
    });

    it('should clear next takeoff id', () => {
      spyOn(activeCanvasService, 'clearNextTakeoff');
      activeCanvasService.cancelRun(false);
      expect(activeCanvasService.clearNextTakeoff).toHaveBeenCalled();
    });

    it('should clear next multiPageRunInfo', () => {
      spyOn(activeCanvasService, 'clearMultiPageRunInfo');
      activeCanvasService.cancelRun(false);
      expect(activeCanvasService.clearMultiPageRunInfo).toHaveBeenCalled();
    });

    it('should invoke delete annotation callback if a new-multi page run was in progress', () => {
      activeCanvasService.setMultiPageRunInfo({
        isNew: true,
        groupId: 'multi-page-group-id',
      } as MultiPageRunInfo);

      activeCanvasService.cancelRun(false);

      expect(CallbackInvoker.invokeDeleteAnnotationCallBack).toHaveBeenCalledWith({ groupId: 'multi-page-group-id' });
    });

    it('should NOT invoke delete annotation callback if a multi-page run in progress is NOT new', () => {
      activeCanvasService.setMultiPageRunInfo({
        isNew: false,
        groupId: 'multi-page-group-id',
      } as MultiPageRunInfo);

      activeCanvasService.cancelRun(false);

      expect(CallbackInvoker.invokeDeleteAnnotationCallBack).not.toHaveBeenCalled();
    });

    it('should NOT invoke delete annotation callback if a multi-page run is NOT in progress', () => {
      activeCanvasService.clearMultiPageRunInfo();

      activeCanvasService.cancelRun(false);

      expect(CallbackInvoker.invokeDeleteAnnotationCallBack).not.toHaveBeenCalled();
    });
  });

  describe('setInitializedCanvasManager()', () => {
    it('should set initialized canvas manager', () => {
      activeCanvasService.setInitializedCanvasManager();

      activeCanvasService.initializedCanvasManager$.subscribe((item) => {
        expect(item).toBeTruthy();
      });
    });

    it('should set isInitializedCanvasManager to true', () => {
      activeCanvasService.setInitializedCanvasManager();

      expect(activeCanvasService.isInitializedCanvasManager).toEqual(true);
    });

    it('should set isInitializedCanvasManager to false', () => {
      activeCanvasService.resetInitializedCanvasManager();

      expect(activeCanvasService.isInitializedCanvasManager).toEqual(false);
    });
  });

  describe('resetInitializedCanvasManager()', () => {
    it('should reset initialized canvas manager', () => {
      activeCanvasService.resetInitializedCanvasManager();

      activeCanvasService.initializedCanvasManager$.subscribe((item) => {
        expect(item).toBeFalsy();
      });
    });
  });

  describe('toggleIsCanvasViewportSet()', () => {
    [true, false].forEach((value) => {
      it(`should ${value ? 'set' : 'not set'}`, (done) => {
        activeCanvasService.toggleIsCanvasViewportSet(value);

        activeCanvasService.isCanvasViewportSet$.subscribe((item) => {
          expect(item).toEqual(value);
          done();
        });
      });
    });
  });

  describe('whenCanvasManagerIsInitialized', () => {
    it('should only call the given callback when canvas manager is initialized', () => {
      activeCanvasService.resetInitializedCanvasManager();

      const callback = jasmine.createSpy('callback');
      activeCanvasService.whenCanvasManagerIsInitialized(callback);

      expect(callback).not.toHaveBeenCalled();

      activeCanvasService.setInitializedCanvasManager();
      expect(callback).toHaveBeenCalled();
    });

    it('should only call the given callback immediately if canvas manager is already initialized', () => {
      activeCanvasService.setInitializedCanvasManager();

      const callback = jasmine.createSpy('callback');
      activeCanvasService.whenCanvasManagerIsInitialized(callback);

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('whenViewportIsSet', () => {
    it('should call the given callback when viewport is set', () => {
      activeCanvasService.isCanvasViewportSet$ = of(true);
      const callback = jasmine.createSpy('callback');

      activeCanvasService.whenViewportIsSet(callback);

      expect(callback).toHaveBeenCalled();
    });

    it('should not call the given callback when viewport is set', () => {
      activeCanvasService.isCanvasViewportSet$ = of(false);
      const callback = jasmine.createSpy('callback');

      activeCanvasService.whenViewportIsSet(callback);

      expect(callback).not.toHaveBeenCalled();
    });
  });

  describe('waitDrawingLoadedForAnnotations', () => {
    it('should return true if there are NO annotations', async () => {
      const annotations = [] as UngroupedAnnotation[];

      const drawingLoaded = await activeCanvasService.waitDrawingLoadedForAnnotations(annotations);

      expect(drawingLoaded).toEqual(true);
    });

    it('should return true if drawing is already loaded', async () => {
      const annotations = [
        {
          id: 'circle-id-1',
          drawingId: 'drawing-id',
        },
        {
          id: 'line-id',
          drawingId: 'drawing-id',
        },
        {
          id: 'circle-id-2',
          drawingId: 'drawing-id',
        },
      ] as UngroupedAnnotation[];

      activeCanvasService.setLoadedDrawingId('drawing-id');
      const drawingLoaded = await activeCanvasService.waitDrawingLoadedForAnnotations(annotations);

      expect(drawingLoaded).toEqual(true);
    });

    it('should return true after drawing is loaded if not already loaded, but not before', fakeAsync(() => {
      const annotations = [
        {
          id: 'circle-id-1',
          drawingId: 'drawing-a',
        },
        {
          id: 'line-id',
          drawingId: 'drawing-a',
        },
        {
          id: 'circle-id-2',
          drawingId: 'drawing-a',
        },
      ] as UngroupedAnnotation[];

      activeCanvasService.setLoadedDrawingId('drawing-b');

      let loaded = undefined;
      activeCanvasService.waitDrawingLoadedForAnnotations(annotations).then((_loaded) => {
        loaded = _loaded;
      });
      tick();
      expect(loaded).toBe(undefined);

      activeCanvasService.setLoadedDrawingId('drawing-a');
      tick();
      expect(loaded).toBe(true);
    }));

    it('should return false if another request for load annotations was made', async () => {
      const annotations = [
        {
          id: 'circle-id-1',
          drawingId: 'drawing-id',
        },
        {
          id: 'line-id',
          drawingId: 'drawing-id',
        },
        {
          id: 'circle-id-2',
          drawingId: 'drawing-id',
        },
      ] as UngroupedAnnotation[];

      const pWaitDrawingLoaded = activeCanvasService.waitDrawingLoadedForAnnotations(annotations);
      activeCanvasService.emitLoadAnnotationsRequested();
      const waitDrawingLoaded = await pWaitDrawingLoaded;

      expect(waitDrawingLoaded).toEqual(false);
    });

    it('should still return true if waiting after load annotations was requested', async () => {
      const annotations = [
        {
          id: 'circle-id-1',
          drawingId: 'drawing-id',
        },
        {
          id: 'line-id',
          drawingId: 'drawing-id',
        },
        {
          id: 'circle-id-2',
          drawingId: 'drawing-id',
        },
      ] as UngroupedAnnotation[];

      const firstLoadPromise = activeCanvasService.waitDrawingLoadedForAnnotations(annotations);

      activeCanvasService.emitLoadAnnotationsRequested(); // this should cause the first load to return false
      const secondLoadPromise = activeCanvasService.waitDrawingLoadedForAnnotations(annotations); // this should still return true when the drawing is loaded, because it started waiting after load was requested

      const firstLoad = await firstLoadPromise;
      expect(firstLoad).toEqual(false);

      activeCanvasService.setLoadedDrawingId('drawing-id');
      const secondLoad = await secondLoadPromise;
      expect(secondLoad).toEqual(true);
    });
  });
});
