import { TestBed } from '@angular/core/testing';
import { Annotation } from '@hcworkspace/shared/annotations/model';
import { AnnotationObjectInfo, AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import AnnotationsHelper from '../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Constants, { MODES } from '../config/constants';
import { ContextInfo, ContextProcessor } from './context.processor';

describe('ContextProcessor', () => {
  let contextProcessor: ContextProcessor;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    contextProcessor = TestBed.inject(ContextProcessor);
  });

  let pointer: { x: number; y: number };
  beforeEach(() => {
    pointer = { x: 12, y: 37 };
  });

  describe('buildContextInfo', () => {
    it('should return nothing if active mode is pan', () => {
      ActiveMode.mode.name = MODES.pan;
      const result = contextProcessor.buildContextInfo(pointer);
      expect(result).toBeFalsy();
    });

    describe('context info', () => {
      beforeEach(() => {
        // ensure context info is populated
        ActiveMode.mode.name = MODES.select;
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

          contextProcessor.buildContextInfo(pointer);

          expect(ActiveCanvas.canvas.searchPossibleTarget).toHaveBeenCalled();
          const searchPossibleTargetArgs = (ActiveCanvas.canvas.searchPossibleTarget as jasmine.Spy).calls.mostRecent()
            .args;
          expect(searchPossibleTargetArgs[0]).toBe(testObject);
          expect(searchPossibleTargetArgs[1].x).toBe(pointer.x);
          expect(searchPossibleTargetArgs[1].y).toBe(pointer.y);
        });
      });

      describe('objectAllowsContextMenu()', () => {
        let testAnnotation: Annotation;

        beforeEach(() => {
          testAnnotation = {} as Annotation;
          spyOn(contextProcessor as any, 'findSelectionObj').and.returnValue(testAnnotation);
        });

        it('should return null if the annotation is textDecoration', () => {
          (testAnnotation as any).specialType = 'textDecoration';

          const result = contextProcessor.buildContextInfo(pointer);
          expect(result).toEqual(null);
        });

        it('should return null if the annotation is not selectable', () => {
          (testAnnotation as any).selectable = false;

          const result = contextProcessor.buildContextInfo(pointer);
          expect(result).toEqual(null);
        });

        it('should return the annotation if it is not selectable but is workspace', () => {
          (testAnnotation as any).selectable = false;
          spyOn(AnnotationObjectInfo, 'isWorkspace').and.returnValue(true);

          const result = contextProcessor.buildContextInfo(pointer);
          expect(result.selectedObject).toEqual(testAnnotation);
        });

        it('should return null if the annotation is locked', () => {
          (testAnnotation as any).selectable = true;
          testAnnotation.locked = true;

          const result = contextProcessor.buildContextInfo(pointer);
          expect(result).toEqual(null);
        });

        it('should return the annotation if it is locked and workspace', () => {
          (testAnnotation as any).selectable = true;
          testAnnotation.locked = true;

          spyOn(AnnotationObjectInfo, 'isWorkspace').and.returnValue(true);

          const result = contextProcessor.buildContextInfo(pointer);
          expect(result.selectedObject).toEqual(testAnnotation);
        });
      });
    });
  });

  describe('canEndRun', () => {
    it('should return false if a run is not active', () => {
      const result = contextProcessor.canEndRun({
        activeRun: false,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false for a length run with 2 objects', () => {
      const result = contextProcessor.canEndRun({
        activeRun: true,
        runType: AnnotationsConstants.GROUP_TYPE.connectedLine,
        runLength: 2,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true for a length run with 3 objects', () => {
      const result = contextProcessor.canEndRun({
        activeRun: true,
        runType: AnnotationsConstants.GROUP_TYPE.connectedLine,
        runLength: 3,
      } as ContextInfo);
      expect(result).toBe(true);
    });

    it('should return false for a count run with 0 objects', () => {
      const result = contextProcessor.canEndRun({
        activeRun: true,
        runType: AnnotationsConstants.GROUP_TYPE.pointGroup,
        runLength: 0,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true for a count run with 1 object', () => {
      const result = contextProcessor.canEndRun({
        activeRun: true,
        runType: AnnotationsConstants.GROUP_TYPE.pointGroup,
        runLength: 1,
      } as ContextInfo);
      expect(result).toBe(true);
    });

    it('should return true for a search result run with 1 object', () => {
      const result = contextProcessor.canEndRun({
        activeRun: true,
        runType: AnnotationsConstants.GROUP_TYPE.pointGroup,
        runLength: 1,
      } as ContextInfo);
      expect(result).toBe(true);
    });
  });

  describe('canToggleAddersAndElevations', () => {
    it('should return false if run is not active', () => {
      const result = contextProcessor.canToggleAddersAndElevations({
        activeRun: false,
        runType: AnnotationsConstants.GROUP_TYPE.connectedLine,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    describe('if run is active', () => {
      it(`should return true if run type is connectedLine`, () => {
        const result = contextProcessor.canToggleAddersAndElevations({
          activeRun: true,
          runType: AnnotationsConstants.GROUP_TYPE.connectedLine,
        } as ContextInfo);
        expect(result).toBe(true);
      });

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
        AnnotationsConstants.GROUP_TYPE.pointGroup,
        AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
      ].forEach((groupType) =>
        it(`should return false if run type is ${groupType}`, () => {
          const result = contextProcessor.canToggleAddersAndElevations({
            activeRun: true,
            runType: groupType,
          } as ContextInfo);
          expect(result).toBe(false);
        })
      );
    });
  });

  describe('canMultiPageRun', () => {
    it('should return false if run is not active', () => {
      const result = contextProcessor.canMultiPageRun({
        activeRun: false,
        runType: AnnotationsConstants.GROUP_TYPE.connectedLine,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false for a length run with 2 objects', () => {
      const result = contextProcessor.canMultiPageRun({
        activeRun: true,
        runType: AnnotationsConstants.GROUP_TYPE.connectedLine,
        runLength: 2,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true for a length run with 3 objects', () => {
      const result = contextProcessor.canMultiPageRun({
        activeRun: true,
        runType: AnnotationsConstants.GROUP_TYPE.connectedLine,
        runLength: 3,
      } as ContextInfo);
      expect(result).toBe(true);
    });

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
      AnnotationsConstants.GROUP_TYPE.pointGroup,
      AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
    ].forEach((groupType) =>
      it(`should return false if run type is ${groupType}`, () => {
        const result = contextProcessor.canMultiPageRun({
          activeRun: true,
          runType: groupType,
        } as ContextInfo);
        expect(result).toBe(false);
      })
    );
  });

  describe('canCancelRun', () => {
    it('should return false if run is not active', () => {
      const result = contextProcessor.canCancelRun({
        activeRun: false,
        runType: AnnotationsConstants.GROUP_TYPE.connectedLine,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    describe('if run is active', () => {
      [
        AnnotationsConstants.GROUP_TYPE.connectedLine,
        AnnotationsConstants.GROUP_TYPE.pointGroup,
        AnnotationsConstants.GROUP_TYPE.searchResults,
      ].forEach((groupType) =>
        it(`should return true if run type is ${groupType}`, () => {
          const result = contextProcessor.canCancelRun({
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
        AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
      ].forEach((groupType) =>
        it(`should return false if run type is ${groupType}`, () => {
          const result = contextProcessor.canCancelRun({
            activeRun: true,
            runType: groupType,
          } as ContextInfo);
          expect(result).toBe(false);
        })
      );
    });
  });

  describe('canUndoInRun', () => {
    it('should return false if run is not active', () => {
      const result = contextProcessor.canUndoInRun({
        activeRun: false,
        runType: AnnotationsConstants.GROUP_TYPE.connectedLine,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    describe('if run is active', () => {
      [AnnotationsConstants.GROUP_TYPE.connectedLine, AnnotationsConstants.GROUP_TYPE.pointGroup].forEach((groupType) =>
        it(`should return true if run type is ${groupType}`, () => {
          const result = contextProcessor.canUndoInRun({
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
          const result = contextProcessor.canUndoInRun({
            activeRun: true,
            runType: groupType,
          } as ContextInfo);
          expect(result).toBe(false);
        })
      );
    });
  });

  describe('canToggleLockWorkspace()', () => {
    it('should return false if the selected object is not defined', () => {
      const result = contextProcessor.canToggleLockWorkspace({} as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if selected object is not workspace', () => {
      spyOn(AnnotationObjectInfo, 'isWorkspace').and.returnValue(false);

      const result = contextProcessor.canToggleLockWorkspace({ selectedObject: {} } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true if selected object is workspace', () => {
      spyOn(AnnotationObjectInfo, 'isWorkspace').and.returnValue(true);

      const result = contextProcessor.canToggleLockWorkspace({ selectedObject: {} } as ContextInfo);
      expect(result).toBe(true);
    });
  });

  describe('canAddToRun()', () => {
    it('should return false if active run is in progress', () => {
      const result = contextProcessor.canAddToRun({ activeRun: true } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if the selected object is not defined', () => {
      const result = contextProcessor.canAddToRun({} as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true if not active run and the selected object support add to run', () => {
      spyOn(AnnotationObjectInfo, 'supportAddToRun').and.returnValue(true);

      const result = contextProcessor.canAddToRun({ selectedObject: {} } as ContextInfo);
      expect(result).toBe(true);
    });
  });

  describe('canAddPointToLine()', () => {
    it('should return false if active run is in progress', () => {
      const result = contextProcessor.canAddPointToLine({ activeRun: true } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if not active run, but selected object is undefined', () => {
      const mock = { activeRun: false, selectedObject: undefined };
      const result = contextProcessor.canAddPointToLine(mock as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true if not active run and the selected object supports add point', () => {
      const mock = { activeRun: false, selectedObject: {} };
      const supportSpy = spyOn(AnnotationObjectInfo, 'supportAddPointToLine').and.returnValue(true);

      const result = contextProcessor.canAddPointToLine(mock as ContextInfo);

      expect(result).toBe(true);
      expect(supportSpy).toHaveBeenCalledWith(mock.selectedObject);
    });
  });

  describe('canSplit()', () => {
    it('should return false if active run is in progress', () => {
      const mock = { activeRun: true, selectedObject: { id: 'a1' } };
      const result = contextProcessor.canSplit(mock as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if not active run, but selected object is undefined', () => {
      const mock = { activeRun: false, selectedObject: undefined };
      const result = contextProcessor.canSplit(mock as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true if not active run and selected object supports merge', () => {
      const supportSpy = spyOn(AnnotationObjectInfo, 'supportSplit').and.returnValue(true);
      const mock = {
        activeRun: false,
        selectedObject: { id: 'a1' },
        objects: [{ id: 'a1' }],
        group: [{ id: 'a1' }, { id: 'b2' }],
      };

      const result = contextProcessor.canSplit(mock as ContextInfo);

      expect(result).toBe(true);
      expect(supportSpy).toHaveBeenCalledWith(mock.selectedObject, mock.group, mock.objects);
    });
  });

  describe('canMerge()', () => {
    it('should return false if active run is in progress', () => {
      const mock = { activeRun: true, selectedObject: { id: 'a1' } };
      const result = contextProcessor.canMerge(mock as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if not active run, but selected object is undefined', () => {
      const mock = { activeRun: false, selectedObject: undefined };
      const result = contextProcessor.canMerge(mock as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true if not active run and selected object supports merge', () => {
      const supportSpy = spyOn(AnnotationObjectInfo, 'supportMerge').and.returnValue(true);
      const mock = {
        activeRun: false,
        selectedObject: { id: 'a1' },
        objects: [{ id: 'a1' }],
        group: [{ id: 'a1' }, { id: 'b2' }],
      };

      const result = contextProcessor.canMerge(mock as ContextInfo);

      expect(result).toBe(true);
      expect(supportSpy).toHaveBeenCalledWith(mock.group);
    });
  });

  describe('canDelete()', () => {
    it('should return false if the context object is not defined', () => {
      const result = contextProcessor.canDelete(null as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true if not active run and the selected object support add to run', () => {
      spyOn(AnnotationObjectInfo, 'supportAddToRun').and.returnValue(true);

      const result = contextProcessor.canAddToRun({ selectedObject: {} } as ContextInfo);
      expect(result).toBe(true);
    });
  });

  describe('copy()', () => {
    it('should return false if run is active', () => {
      const result = contextProcessor.canCopy({ activeRun: true } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if the selected object is not defined', () => {
      const result = contextProcessor.canCopy({} as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true if run is not active and exist selected object', () => {
      const result = contextProcessor.canCopy({ selectedObject: {} } as ContextInfo);
      expect(result).toBe(true);
    });
  });

  describe('paste()', () => {
    it('should return false if run is active', () => {
      const result = contextProcessor.canPaste({ activeRun: true } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if the selected object is defined', () => {
      const result = contextProcessor.canPaste({ selectedObject: {} } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true if run is not active and not exist selected object', () => {
      const result = contextProcessor.canPaste({} as ContextInfo);
      expect(result).toBe(true);
    });
  });

  describe('canChangeZOrder()', () => {
    it('should return false if selected object is not defined', () => {
      const result = contextProcessor.canChangeZOrder({ } as ContextInfo);
      expect(result).toBe(false);
    });

    [
      AnnotationsConstants.GROUP_TYPE.linkedView,
      AnnotationsConstants.GROUP_TYPE.legend
    ].forEach((groupType) =>
      it(`should return false if group type is ${groupType}`, () => {
        const result = contextProcessor.canChangeZOrder({
          selectedObject:{   
            groupType: groupType     
          }  
        } as ContextInfo);
        expect(result).toBe(false);
      }));
    [
      AnnotationsConstants.GROUP_TYPE.areaAnnotation,
      AnnotationsConstants.GROUP_TYPE.arrow,
      AnnotationsConstants.GROUP_TYPE.calibrationLine,
      AnnotationsConstants.GROUP_TYPE.circle,
      AnnotationsConstants.GROUP_TYPE.connectedPolygon,
      AnnotationsConstants.GROUP_TYPE.dimensionLine,
      AnnotationsConstants.GROUP_TYPE.highlighter,
      AnnotationsConstants.GROUP_TYPE.highlighterLine,
      AnnotationsConstants.GROUP_TYPE.rectangle,
      AnnotationsConstants.GROUP_TYPE.rectangleWorkspace,
      AnnotationsConstants.GROUP_TYPE.stickyNote,
      AnnotationsConstants.GROUP_TYPE.searchResults,
      AnnotationsConstants.GROUP_TYPE.pointGroup,
      AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
    ].forEach((groupType) =>
      it(`should return true if group type is ${groupType}`, () => {
        const result = contextProcessor.canChangeZOrder({
          selectedObject:{   
            groupType: groupType     
          }  
        } as ContextInfo);
        expect(result).toBe(true);
      }));
    });
});
