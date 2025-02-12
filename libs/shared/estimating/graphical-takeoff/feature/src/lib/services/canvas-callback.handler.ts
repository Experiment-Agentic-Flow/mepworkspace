import { Injectable } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DeletePreventedCallbackData } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CANVAS_CALLBACK_NAME, CanvasCallback } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

export interface NotifyHandlerOptions {
  cannotDeleteMultiDrawingLinkCallback?(): void;
  deleteLinkedAnnotationGroupCallback?(args: { takeoffId?: string; groupId: string }): void;
}

/**
 * Handles callbacks from canvas for both main and detached windows.
 */
@Injectable({
  providedIn: 'root',
})
export class CanvasCallbackHandler {
  constructor(private annotationsFacade: AnnotationsFacade) {}

  handleNotifyCallback(event: CanvasCallback, notifyHandlerOptions: NotifyHandlerOptions) {
    switch (event?.name) {
      case CANVAS_CALLBACK_NAME.deleteAnnotationCallBack: {
        this.deleteAnnotationGroup(event.data, notifyHandlerOptions);
        break;
      }
      case CANVAS_CALLBACK_NAME.deletePreventedCallBack: {
        const { object, reason } = event.data as DeletePreventedCallbackData;
        switch (reason) {
          case 'cannotDeleteAnyMoreIndividualPoints':
          case 'cannotDeleteLastLinkedPoint':
          case 'cannotDeleteLine': {
            this.deleteAnnotationGroup(object, notifyHandlerOptions);
            break;
          }
          case 'cannotDeleteMultiDrawingLink': {
            notifyHandlerOptions.cannotDeleteMultiDrawingLinkCallback();
            break;
          }
        }
        break;
      }
    }
  }

  private deleteAnnotationGroup(
    args: { takeoffId?: string; groupId: string },
    notifyHandlerOptions: NotifyHandlerOptions
  ) {
    if (args.takeoffId) {
      notifyHandlerOptions.deleteLinkedAnnotationGroupCallback(args);
    } else {
      this.annotationsFacade.deleteAnnotationGroupById(args.groupId);
    }
  }
}
