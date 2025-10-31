import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasTool, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { NoteAnnotationToolHandler } from './note-annotation.tool-handler';

describe('NoteAnnotationToolHandler', () => {
  let noteAnnotationTool: NoteAnnotationToolHandler;
  let canvas: fabric.Canvas;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;
  let annotationSaveProcessor: AnnotationSaveProcessor;

  beforeEach(() => {
    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: AnnotationGroupType.note } as CanvasTool);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);
    jest.spyOn(objectFactory, 'buildNoteAnnotation').mockImplementation((options, top, left, width, height) =>
      Object.assign(
        {
          setCoords: jest.fn().mockName('obj.setCoords'),
          enterEditing: jest.fn().mockName('obj.enterEditing'),
          selectAll: jest.fn().mockName('obj.selectAll'),
          resizeToTextWidth: jest.fn().mockName('obj.resizeToTextWidth'),
          canvas: Object.assign({ setActiveObject: jest.fn().mockName('obj.setActiveObject') }),
        },
        options,
        {
          top: 10,
          left: 10,
          width: 300,
          height: 500,
        }
      )
    );

    canvas = FabricCanvasMock.getCanvas();
    canvas.getPointer = jest.fn().mockImplementation((e: MouseEvent) => ({
      x: e.clientX,
      y: e.clientY,
    }));

    noteAnnotationTool = TestBed.configureTestingModule({
      providers: [
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
      ],
    }).inject(NoteAnnotationToolHandler);
    noteAnnotationTool.initialize(canvas);

    ActiveMode.isPanning = false;
  });

  describe('isActive', () => {
    it('should return false if tool name is not stickyNote', () => {
      //Arrange
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));

      //Act
      const result = noteAnnotationTool.isActive();

      //Assert
      expect(result).toEqual(false);
    });

    it('should return false if ActiveMode.mode.name has value MODES.pan', () => {
      //Arrange
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);

      //Act
      const result = noteAnnotationTool.isActive();

      //Assert
      expect(result).toEqual(false);
    });

    it('should return true if tool name is stickyNote and mode is select', () => {
      //Arrange
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.note }));

      //Act
      const result = noteAnnotationTool.isActive();

      //Assert
      expect(result).toEqual(true);
    });

    it('should return false if ActiveMode.IsPanning is true', () => {
      ActiveMode.isPanning = true;
      const result = noteAnnotationTool.isActive();

      expect(result).toEqual(false);
    });
  });

  describe('onMouseDown', () => {
    it('should add sticky tool', () => {
      //Arrange, Act
      noteAnnotationTool.onMouseDown({ e: new MouseEvent('mousedown', { clientX: 100, clientY: 400 }) });

      //Assert
      const stickyNote = jest.spyOn(canvas, 'add').mock.calls[0][0];

      expect(canvas.add).toHaveBeenCalledWith(stickyNote);
    });
  });

  describe('onMouseUp', () => {
    it('should do nothing', () => {
      //Arrange, Act
      noteAnnotationTool.onMouseUp();

      //Assert
      expect(canvas.fire).toHaveBeenCalledTimes(0);
    });

    it('should enter editing and select text without setting active object', () => {
      //Arrange
      noteAnnotationTool.onMouseDown({ e: new MouseEvent('mousedown', { clientX: 100, clientY: 400 }) });
      const stickyNote = jest.spyOn(canvas, 'add').mock.calls[0][0] as any;
      stickyNote.canvas = undefined;

      //Act
      noteAnnotationTool.onMouseUp();

      //Assert
      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledTimes(1);
      const saveCall = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[0];
      expect(saveCall[0][0]).toBe(stickyNote);
      expect(saveCall[1]).toEqual(
        expect.objectContaining({
          isNew: true,
          notify: true,
          context: null,
          actionType: ActionType.createGroup,
        })
      );
      expect(utilities.moveToMainCanvas).toHaveBeenCalledWith(stickyNote);
      expect(stickyNote.setCoords).toHaveBeenCalledTimes(2);
      expect(stickyNote.enterEditing).toHaveBeenCalledTimes(1);
      expect(stickyNote.selectAll).toHaveBeenCalledTimes(1);
      expect(stickyNote.canvas).toBeUndefined();
    });

    it('should enter editing and select text setting active object', () => {
      //Arrange
      noteAnnotationTool.onMouseDown({ e: new MouseEvent('mousedown', { clientX: 100, clientY: 400 }) });
      const stickyNote = jest.spyOn(canvas, 'add').mock.calls[0][0] as any;

      //Act
      noteAnnotationTool.onMouseUp();

      //Assert
      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledTimes(1);
      const saveCall = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[0];
      expect(saveCall[0][0]).toBe(stickyNote);
      expect(saveCall[1]).toEqual(
        expect.objectContaining({
          isNew: true,
          notify: true,
          context: null,
          actionType: expect.any(String),
        })
      );
      expect(utilities.moveToMainCanvas).toHaveBeenCalledWith(stickyNote);
      expect(stickyNote.setCoords).toHaveBeenCalledTimes(2);
      expect(stickyNote.enterEditing).toHaveBeenCalledTimes(1);
      expect(stickyNote.selectAll).toHaveBeenCalledTimes(1);
      expect(stickyNote.canvas.setActiveObject).toHaveBeenCalledTimes(1);
    });
  });

  describe('cancelRun', () => {
    it('should reset the tool state', () => {
      noteAnnotationTool.cancelRun({ isExternal: true });

      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
    });
  });
});
