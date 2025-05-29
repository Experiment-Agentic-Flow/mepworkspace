import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { CanvasTool } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { ImageAnnotationProcessor } from '../../application-services/image-annotation.processor';
import { StateService } from '../../application-services/state.service';
import { PasteManager } from '../core/paste-manager';
import Utilities from '../core/utilities';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { PolarUtils } from '../core/utilities.polar';
import { UncountUtils } from '../core/utilities.uncount';
import { KeyboardEventsProcessor } from './keyboard-events.processor';

describe('KeyboardEventsProcessor', () => {
  let estimatesFacade: EstimatesFacade;
  let imageAnnotationProcessor: ImageAnnotationProcessor;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let stateService: StateService;
  let pasteManager: PasteManager;
  let utilities: Utilities;
  let enableTrimbleConnectProjectsBehaviorSubject: BehaviorSubject<boolean>;
  let isEstimateLinkedToProjectBehaviorSubject: BehaviorSubject<boolean>;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
    jest.spyOn(Utilities, 'setCursors');
    jest.spyOn(window, 'setTimeout');

    isEstimateLinkedToProjectBehaviorSubject = new BehaviorSubject<boolean>(false);
    estimatesFacade = MockService(EstimatesFacade, {
      isEstimateLinkedToProject$: isEstimateLinkedToProjectBehaviorSubject,
    });
    spyOnAllFunctions(estimatesFacade);

    imageAnnotationProcessor = MockService(ImageAnnotationProcessor);
    spyOnAllFunctions(imageAnnotationProcessor);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasTool() {
        return signal(undefined);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    enableTrimbleConnectProjectsBehaviorSubject = new BehaviorSubject<boolean>(false);
    stateService = MockService(StateService, {
      enableTrimbleConnectProjects$: enableTrimbleConnectProjectsBehaviorSubject,
    });
    spyOnAllFunctions(stateService);

    pasteManager = MockService(PasteManager);
    spyOnAllFunctions(pasteManager);

    utilities = MockService(Utilities);

    TestBed.configureTestingModule({
      providers: [
        KeyboardEventsProcessor,
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: ImageAnnotationProcessor, useValue: imageAnnotationProcessor },
        { provide: PasteManager, useValue: pasteManager },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: StateService, useValue: stateService },
        { provide: Utilities, useValue: utilities },
      ],
    });
  });

  afterEach(() => {
    UncountUtils.override = false;
  });

  describe('constructor', () => {
    it('should set UncountUtils.toggle and DisconnectUtils.toggle to false if canvasTool is false', async () => {
      const canvasTool = signal<CanvasTool>({ name: AnnotationGroupType.lengthTakeoff });
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(canvasTool);

      UncountUtils.toggle = true;
      DisconnectUtils.toggle = true;

      TestBed.inject(KeyboardEventsProcessor);
      await TestBed.inject(ApplicationRef).whenStable();

      expect(UncountUtils.toggle).toBe(true);
      expect(DisconnectUtils.toggle).toBe(true);

      canvasTool.set(undefined);
      await TestBed.inject(ApplicationRef).whenStable();

      expect(UncountUtils.toggle).toBe(false);
      expect(DisconnectUtils.toggle).toBe(false);
    });
  });

  describe('onKeyDown', () => {
    it('should fire key down on canvas', () => {
      const subject = TestBed.inject(KeyboardEventsProcessor);
      const e = new KeyboardEvent('test');
      subject.onKeyDown(e);
      expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith('key:down', e);
    });

    it('should fire key down on foreground canvas', () => {
      const subject = TestBed.inject(KeyboardEventsProcessor);
      const e = new KeyboardEvent('test');
      subject.onKeyDown(e);
      expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith('key:down', e);
    });
  });

  describe('onKeyUp', () => {
    it('should fire key up on canvas', () => {
      const subject = TestBed.inject(KeyboardEventsProcessor);
      const e = new KeyboardEvent('test');
      subject.onKeyUp(e);
      expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith('key:up', e);
    });

    it('should fire key up on foreground canvas', () => {
      const subject = TestBed.inject(KeyboardEventsProcessor);
      const e = new KeyboardEvent('test');
      subject.onKeyUp(e);
      expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith('key:up', e);
    });

    it('should toggle keyboard overrides off', () => {
      const subject = TestBed.inject(KeyboardEventsProcessor);
      PolarUtils.override = true;
      DisconnectUtils.override = true;
      UncountUtils.override = true;

      const e = new KeyboardEvent('test');
      subject.onKeyUp(e);

      expect(PolarUtils.override).toBe(false);
      expect(DisconnectUtils.override).toBe(false);
      expect(UncountUtils.override).toBe(false);
    });

    it('should not fire active canvas events if fireActiveCanvasEvents is false', () => {
      const subject = TestBed.inject(KeyboardEventsProcessor);
      PolarUtils.override = true;
      DisconnectUtils.override = true;
      UncountUtils.override = true;

      const e = new KeyboardEvent('test');
      subject.onKeyUp(e, false);

      expect(PolarUtils.override).toBe(false);
      expect(DisconnectUtils.override).toBe(false);
      expect(UncountUtils.override).toBe(false);

      expect(ActiveCanvas.canvas.fire).not.toHaveBeenCalledWith('key:up', e);
      expect(ActiveCanvas.foregroundCanvas.fire).not.toHaveBeenCalledWith('key:up', e);
    });
  });

  describe('turnOffKeyboardOverrides', () => {
    it('should turn off keyboard overrides off', () => {
      const subject = TestBed.inject(KeyboardEventsProcessor);
      PolarUtils.override = true;
      DisconnectUtils.override = true;
      UncountUtils.override = true;

      subject.turnOffKeyboardOverrides();

      expect(PolarUtils.override).toBe(false);
      expect(DisconnectUtils.override).toBe(false);
      expect(UncountUtils.override).toBe(false);
    });
  });

  describe('onPaste', () => {
    it('should upload file', () => {
      const subject = TestBed.inject(KeyboardEventsProcessor);
      enableTrimbleConnectProjectsBehaviorSubject.next(true);
      isEstimateLinkedToProjectBehaviorSubject.next(true);
      const clipboardEvent = {
        clipboardData: {
          items: {
            0: {
              kind: 'file',
              getAsFile: () => {},
            } as DataTransferItem,
          } as any as DataTransferItemList,
        } as DataTransfer,
      } as ClipboardEvent;
      const file = clipboardEvent.clipboardData.items[0].getAsFile();

      subject.onPaste(clipboardEvent);

      const callback = (pasteManager.queuePasteExecution as jest.Mock).mock.lastCall[0];
      callback();

      expect(sharedGraphicalTakeoffFacade.toggleAddImageNoProjectPopup).not.toHaveBeenCalled();
      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'image');
      expect(imageAnnotationProcessor.createImageAnnotation).toHaveBeenCalledWith(file);
    });

    it('should not upload file if user does not has access to Projects Feature', () => {
      const subject = TestBed.inject(KeyboardEventsProcessor);
      enableTrimbleConnectProjectsBehaviorSubject.next(false);
      const clipboardEvent = {
        clipboardData: {
          items: {
            0: {
              kind: 'file',
              getAsFile: () => {},
            } as DataTransferItem,
          } as any as DataTransferItemList,
        } as DataTransfer,
      } as ClipboardEvent;

      subject.onPaste(clipboardEvent);

      expect(sharedGraphicalTakeoffFacade.toggleAddImageNoProjectPopup).not.toHaveBeenCalled();
      expect(pasteManager.queuePasteExecution).not.toHaveBeenCalled();
      expect(imageAnnotationProcessor.createImageAnnotation).not.toHaveBeenCalled();
    });

    it('should open add image without connect popup when estimate is not linked to a project', () => {
      const subject = TestBed.inject(KeyboardEventsProcessor);
      enableTrimbleConnectProjectsBehaviorSubject.next(true);
      isEstimateLinkedToProjectBehaviorSubject.next(false);
      const clipboardEvent = {
        clipboardData: {
          items: {
            0: {
              kind: 'file',
              getAsFile: () => {},
            } as DataTransferItem,
          } as any as DataTransferItemList,
        } as DataTransfer,
      } as ClipboardEvent;

      subject.onPaste(clipboardEvent);

      expect(sharedGraphicalTakeoffFacade.toggleAddImageNoProjectPopup).toHaveBeenCalledWith(true);
      expect(pasteManager.queuePasteExecution).not.toHaveBeenCalled();
      expect(imageAnnotationProcessor.createImageAnnotation).not.toHaveBeenCalled();
    });

    it('should not upload file if the type of the item from clipboard is not file', () => {
      const subject = TestBed.inject(KeyboardEventsProcessor);
      enableTrimbleConnectProjectsBehaviorSubject.next(true);
      isEstimateLinkedToProjectBehaviorSubject.next(true);
      const clipboardEvent = {
        clipboardData: {
          items: {
            0: {
              kind: 'string',
              getAsFile: () => {},
            } as DataTransferItem,
          } as any as DataTransferItemList,
        } as DataTransfer,
      } as ClipboardEvent;

      subject.onPaste(clipboardEvent);

      expect(sharedGraphicalTakeoffFacade.toggleAddImageNoProjectPopup).not.toHaveBeenCalled();
      expect(pasteManager.queuePasteExecution).not.toHaveBeenCalled();
      expect(imageAnnotationProcessor.createImageAnnotation).not.toHaveBeenCalled();
    });
  });
});
