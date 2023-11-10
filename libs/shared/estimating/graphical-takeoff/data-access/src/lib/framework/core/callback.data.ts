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

export interface SaveWorkspaceCallbackData {
  workspace: any;
  saveCallback: () => void;
  cancelCallback: () => void;
}
