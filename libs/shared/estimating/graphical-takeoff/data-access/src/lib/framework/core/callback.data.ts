import { ActionType, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities, SerializedAnnotationObject } from '@hcworkspace/shared/estimating/annotations/util';
import { CanvasDataSaveOptions } from './data-serializer';

export interface ObjectsSelectedCallbackData {
  selectedAnnotationIds: string[];
  isExternal?: boolean;
}

export interface CancelRunCallBackData {
  isExternal?: boolean;
  groupId?: string;
}

export interface DeletePreventedCallbackData {
  object: any;
  reason:
    | 'cannotDeleteLine'
    | 'cannotDeleteMultiDrawingLink'
    | 'cannotDeleteLastLinkedPoint'
    | 'cannotDeleteAnyMoreIndividualPoints';
}

export interface SaveAnnotationGroupsCallbackData {
  objects: {
    command: SaveAnnotationGroupsCallbackDataCommand;
    crudOperation: CrudOperation;
  }[];
  options: { actionType: ActionType };
}

export interface SaveAnnotationGroupsCallbackDataCommand {
  objects: SerializedAnnotationObject[];
  options: CanvasDataSaveOptions;
  groupCount: Quantities;
  /**
   * Viewport is used when saving linked views.
   */
  viewport?: {
    zoomValue: number;
    absolutePanX: number;
    absolutePanY: number;
  };
}

export interface SaveWorkspaceCallbackData {
  workspace: any;
  saveCallback: (detailScale?: any) => void;
  cancelCallback: () => void;
}
