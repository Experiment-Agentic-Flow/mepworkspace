import { TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import { ImageAnnotationProcessor } from '../../application-services/image-annotation.processor';
import { StateService } from '../../application-services/state.service';
import CallbackInvoker from '../core/callback-invoker';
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
  let enableTrimbleConnectProjectsBehaviorSubject: BehaviorSubject<boolean>;
  let isEstimateLinkedToProjectBehaviorSubject: BehaviorSubject<boolean>;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    CallbackInvoker.invoke = () => {};

    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeNotify');
    spyOn(Utilities, 'setCursors');
    spyOn(window, 'setTimeout');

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

    TestBed.configureTestingModule({
      providers: [
        KeyboardEventsProcessor,
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: ImageAnnotationProcessor, useValue: imageAnnotationProcessor },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: StateService, useValue: stateService },
      ],
    });
    subject = TestBed.inject(KeyboardEventsProcessor);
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

      const e = new KeyboardEvent('test');
      subject.turnOffKeyboardOverrides(e);

      expect(PolarUtils.override).toBe(false);
      expect(DisconnectUtils.isDisconnectIsActive).toBe(false);
      expect(UncountUtils.isUncountedIsActive).toBe(false);
    });
  });

  describe('uploadFile', () => {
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

      subject.uploadFile(clipboardEvent);

      expect(sharedGraphicalTakeoffFacade.toggleAddImageWithoutConnectPopup).not.toHaveBeenCalled();
      expect(imageAnnotationProcessor.createImageAnnotation).toHaveBeenCalledWith(
        clipboardEvent.clipboardData.items[0].getAsFile()
      );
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

      subject.uploadFile(clipboardEvent);

      expect(sharedGraphicalTakeoffFacade.toggleAddImageWithoutConnectPopup).not.toHaveBeenCalled();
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

      subject.uploadFile(clipboardEvent);

      expect(sharedGraphicalTakeoffFacade.toggleAddImageWithoutConnectPopup).toHaveBeenCalledWith(true);
      expect(imageAnnotationProcessor.createImageAnnotation).not.toHaveBeenCalled();
    });

    it('should not upload file if the type of the item from clipboard is not file', () => {
      enableTrimbleConnectProjectsBehaviorSubject.next(true);
      isEstimateLinkedToProjectBehaviorSubject.next(true);
      const clipboardEvent = {
        clipboardData: {
          items: {
            0: {
              kind: 'text',
              getAsFile: () => {},
            } as DataTransferItem,
          } as any as DataTransferItemList,
        } as DataTransfer,
      } as ClipboardEvent;

      subject.uploadFile(clipboardEvent);

      expect(sharedGraphicalTakeoffFacade.toggleAddImageWithoutConnectPopup).not.toHaveBeenCalled();
      expect(imageAnnotationProcessor.createImageAnnotation).not.toHaveBeenCalled();
    });
  });
});
