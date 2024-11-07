import { TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { ImageAnnotationProcessor } from '../../application-services/image-annotation.processor';
import { StateService } from '../../application-services/state.service';
import CallbackInvoker from '../core/callback-invoker';
import { PasteManager } from '../core/paste-manager';
import Utilities from '../core/utilities';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { PolarUtils } from '../core/utilities.polar';
import { UncountUtils } from '../core/utilities.uncount';
import { KeyboardEventsProcessor } from './keyboard-events.processor';

describe('KeyboardEventsProcessor', () => {
  let subject: KeyboardEventsProcessor;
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

    CallbackInvoker.invoke = () => {};

    jest.spyOn(CallbackInvoker, 'invoke');
    jest.spyOn(CallbackInvoker, 'invokeNotify');
    jest.spyOn(Utilities, 'setCursors');
    jest.spyOn(window, 'setTimeout');

    isEstimateLinkedToProjectBehaviorSubject = new BehaviorSubject<boolean>(false);
    estimatesFacade = MockService(EstimatesFacade, {
      isEstimateLinkedToProject$: isEstimateLinkedToProjectBehaviorSubject,
    });
    spyOnAllFunctions(estimatesFacade);

    imageAnnotationProcessor = MockService(ImageAnnotationProcessor);
    spyOnAllFunctions(imageAnnotationProcessor);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade);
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
    subject = TestBed.inject(KeyboardEventsProcessor);
  });

  afterEach(() => {
    UncountUtils.isUncountedIsActive = false;
  });

  describe('onKeyDown', () => {
    it('should fire key down on canvas', () => {
      const e = new KeyboardEvent('test');
      subject.onKeyDown(e);
      expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith('key:down', e);
    });

    it('should fire key down on foreground canvas', () => {
      const e = new KeyboardEvent('test');
      subject.onKeyDown(e);
      expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith('key:down', e);
    });
  });

  describe('onKeyUp', () => {
    it('should fire key up on canvas', () => {
      const e = new KeyboardEvent('test');
      subject.onKeyUp(e);
      expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith('key:up', e);
    });

    it('should fire key up on foreground canvas', () => {
      const e = new KeyboardEvent('test');
      subject.onKeyUp(e);
      expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith('key:up', e);
    });

    it('should toggle keyboard overrides off', () => {
      PolarUtils.override = true;
      DisconnectUtils.isDisconnectIsActive = true;
      UncountUtils.isUncountedIsActive = true;

      const e = new KeyboardEvent('test');
      subject.onKeyUp(e);

      expect(PolarUtils.override).toBe(false);
      expect(DisconnectUtils.isDisconnectIsActive).toBe(false);
      expect(UncountUtils.isUncountedIsActive).toBe(false);
    });

    it('should not fire active canvas events if fireActiveCanvasEvents is false', () => {
      PolarUtils.override = true;
      DisconnectUtils.isDisconnectIsActive = true;
      UncountUtils.isUncountedIsActive = true;

      const e = new KeyboardEvent('test');
      subject.onKeyUp(e, false);

      expect(PolarUtils.override).toBe(false);
      expect(DisconnectUtils.isDisconnectIsActive).toBe(false);
      expect(UncountUtils.isUncountedIsActive).toBe(false);

      expect(ActiveCanvas.canvas.fire).not.toHaveBeenCalledWith('key:up', e);
      expect(ActiveCanvas.foregroundCanvas.fire).not.toHaveBeenCalledWith('key:up', e);
    });
  });

  describe('turnOffKeyboardOverrides', () => {
    it('should turn off keyboard overrides off', () => {
      PolarUtils.override = true;
      DisconnectUtils.isDisconnectIsActive = true;
      UncountUtils.isUncountedIsActive = true;

      subject.turnOffKeyboardOverrides();

      expect(PolarUtils.override).toBe(false);
      expect(DisconnectUtils.isDisconnectIsActive).toBe(false);
      expect(UncountUtils.isUncountedIsActive).toBe(false);
    });
  });

  describe('onPaste', () => {
    it('should upload file', () => {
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
