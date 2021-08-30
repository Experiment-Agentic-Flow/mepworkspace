import { TestBed } from '@angular/core/testing';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import AnnotationsHelper from '../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Constants from '../config/constants';
import { ContextInfo, ContextProcessor } from './context.processor';
import { CursorEventsProcessor } from './cursor-events.processor';

describe('ContextProcessor', () => {
  let subject: ContextProcessor;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    subject = TestBed.inject(ContextProcessor);
  });

  let pointer: { x: number; y: number };
  beforeEach(() => {
    pointer = { x: 12, y: 37 };
  });

  describe('buildContextInfo', () => {
    it('should return nothing if active mode is pan', () => {
      ActiveMode.mode.name = Constants.MODES.pan;
      const result = subject.buildContextInfo(pointer);
      expect(result).toBeFalsy();
    });

    it('should return nothing if active mode is auto count', () => {
      ActiveMode.mode.name = 'Auto Count';
      const result = subject.buildContextInfo(pointer);
      expect(result).toBeFalsy();
    });

    it('should return nothing if active mode is review on drawing', () => {
      ActiveMode.mode.name = 'reviewOnDrawing';
      const result = subject.buildContextInfo(pointer);
      expect(result).toBeFalsy();
    });

    describe('context info', () => {
      beforeEach(() => {
        // ensure context info is populated
        ActiveMode.mode.name = '';
        ActiveRun.inProgress = false;
        ActiveRun.run.length = 0;
      });

      describe('findSelectionObj()', () => {
        it('should call search possible target for each canvas object', () => {
          (ActiveCanvas.canvas.searchPossibleTarget as jasmine.Spy).and.returnValue(true);
          const testObject = AnnotationsHelper.generateAnnotationObjects.connectedLine(2)[2];
          spyOn(ActiveCanvas.canvas, 'forEachObject').and.callFake(function (callback) {
            callback(testObject);
          } as any);

          subject.buildContextInfo(pointer);

          expect(ActiveCanvas.canvas.searchPossibleTarget).toHaveBeenCalled();
          const searchPossibleTargetArgs = (ActiveCanvas.canvas.searchPossibleTarget as jasmine.Spy).calls.mostRecent()
            .args;
          expect(searchPossibleTargetArgs[0]).toBe(testObject);
          expect(searchPossibleTargetArgs[1].x).toBe(pointer.x);
          expect(searchPossibleTargetArgs[1].y).toBe(pointer.y);
        });
      });
    });
  });

  describe('canEndRun', () => {
    it('should return false if a run is not active', () => {
      const result = subject.canEndRun({
        activeRun: false,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false for a length run with 2 objects', () => {
      const result = subject.canEndRun({
        activeRun: true,
        runType: AnnotationsConstants.GROUP_TYPE.connectedLine,
        runLength: 2,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true for a length run with 3 objects', () => {
      const result = subject.canEndRun({
        activeRun: true,
        runType: AnnotationsConstants.GROUP_TYPE.connectedLine,
        runLength: 3,
      } as ContextInfo);
      expect(result).toBe(true);
    });

    it('should return false for a count run with 0 objects', () => {
      const result = subject.canEndRun({
        activeRun: true,
        runType: AnnotationsConstants.GROUP_TYPE.pointGroup,
        runLength: 0,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true for a count run with 1 object', () => {
      const result = subject.canEndRun({
        activeRun: true,
        runType: AnnotationsConstants.GROUP_TYPE.pointGroup,
        runLength: 1,
      } as ContextInfo);
      expect(result).toBe(true);
    });
  });

  describe('canCancelRun', () => {
    it('should return false if run is not active', () => {
      const result = subject.canCancelRun({
        activeRun: false,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    describe('if run is active', () => {
      [AnnotationsConstants.GROUP_TYPE.connectedLine, AnnotationsConstants.GROUP_TYPE.pointGroup].forEach((groupType) =>
        it(`should return true if run type is ${groupType}`, () => {
          const result = subject.canCancelRun({
            activeRun: true,
            runType: groupType,
          } as ContextInfo);
          expect(result).toBe(true);
        })
      );

      [
        AnnotationsConstants.GROUP_TYPE.areaAnnotation,
        AnnotationsConstants.GROUP_TYPE.arrow,
        AnnotationsConstants.GROUP_TYPE.calibrationLine,
        AnnotationsConstants.GROUP_TYPE.circle,
        AnnotationsConstants.GROUP_TYPE.connectedPolygon,
        AnnotationsConstants.GROUP_TYPE.dimensionLine,
        AnnotationsConstants.GROUP_TYPE.highlighter,
        AnnotationsConstants.GROUP_TYPE.highlighterLine,
        AnnotationsConstants.GROUP_TYPE.linkedView,
        AnnotationsConstants.GROUP_TYPE.rectangle,
        AnnotationsConstants.GROUP_TYPE.rectangleWorkspace,
        AnnotationsConstants.GROUP_TYPE.stickyNote,
        AnnotationsConstants.GROUP_TYPE.searchResults,
        AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
      ].forEach((groupType) =>
        it(`should return false if run type is ${groupType}`, () => {
          const result = subject.canCancelRun({
            activeRun: true,
            runType: groupType,
          } as ContextInfo);
          expect(result).toBe(false);
        })
      );
    });
  });
});
