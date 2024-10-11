import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasTool, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import Constants from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { NoteAnnotationToolHandler } from './note-annotation.tool-handler';

describe('NoteAnnotationToolHandler', () => {
  let noteAnnotationTool: NoteAnnotationToolHandler;
  let canvas: fabric.Canvas;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;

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

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);
    (objectFactory.buildNoteAnnotation as jasmine.Spy).and.callFake((options, top, left, width, height) =>
      Object.assign(
        {
          setCoords: jasmine.createSpy('obj.setCoords'),
          enterEditing: jasmine.createSpy('obj.enterEditing'),
          selectAll: jasmine.createSpy('obj.selectAll'),
          canvas: Object.assign({ setActiveObject: jasmine.createSpy('obj.setActiveObject') }),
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

    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeCancelRunCallback');

    canvas = FabricCanvasMock.getCanvas();
    (canvas.getPointer as jasmine.Spy).and.callFake((e: MouseEvent) => ({
      x: e.clientX,
      y: e.clientY,
    }));

    noteAnnotationTool = TestBed.configureTestingModule({
      providers: [
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(NoteAnnotationToolHandler);
    noteAnnotationTool.initialize(canvas);

    ActiveMode.isPanning = false;
  });

  describe('isActive', () => {
    it('should return false if tool name is not stickyNote', () => {
      //Arrange
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(signal(undefined));

      //Act
      const result = noteAnnotationTool.isActive();

      //Assert
      expect(result).toEqual(false);
    });

    it('should return false if ActiveMode.mode.name has value MODES.pan', () => {
      //Arrange
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasMode', 'get').and.returnValue(signal<MODES>(MODES.pan));

      //Act
      const result = noteAnnotationTool.isActive();

      //Assert
      expect(result).toEqual(false);
    });

    it('should return true if tool name is stickyNote and mode is select', () => {
      //Arrange
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(
        signal({ name: AnnotationGroupType.note })
      );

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
      const stickyNote = (canvas.add as jasmine.Spy).calls.argsFor(0)[0];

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
      const stickyNote = (canvas.add as jasmine.Spy).calls.argsFor(0)[0];
      stickyNote.canvas = undefined;

      //Act
      noteAnnotationTool.onMouseUp();

      //Assert
      expect(canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.newObjectAdded, stickyNote);
      expect(stickyNote.setCoords).toHaveBeenCalledTimes(2);
      expect(stickyNote.enterEditing).toHaveBeenCalledTimes(1);
      expect(stickyNote.selectAll).toHaveBeenCalledTimes(1);
    });

    it('should enter editing and select text setting active object', () => {
      //Arrange
      noteAnnotationTool.onMouseDown({ e: new MouseEvent('mousedown', { clientX: 100, clientY: 400 }) });
      const stickyNote = (canvas.add as jasmine.Spy).calls.argsFor(0)[0];

      //Act
      noteAnnotationTool.onMouseUp();

      //Assert
      expect(canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.newObjectAdded, stickyNote);
      expect(stickyNote.setCoords).toHaveBeenCalledTimes(2);
      expect(stickyNote.enterEditing).toHaveBeenCalledTimes(1);
      expect(stickyNote.selectAll).toHaveBeenCalledTimes(1);
      expect(stickyNote.canvas.setActiveObject).toHaveBeenCalledTimes(1);
    });
  });
});
