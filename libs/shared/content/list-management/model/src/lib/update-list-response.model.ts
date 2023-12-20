export interface UpdateListResponse {
  IsListSuccessfullyUpdated: boolean;
  error: string;
}

export enum ErrorMessage {
  SourceListNotFound = 'SourceListNotFound',
  DestinationListNotFound = 'DestinationListNotFound',
  ListAlreadyExists = 'ListAlreadyExists',
  CannotMoveListToDifferentCategory = 'CannotMoveListToDifferentCategory',
  ListWithSameDescriptionAlreadyExists = 'ListWithSameDescriptionAlreadyExists',
  CannotMoveListToDirectDescendant = 'CannotMoveListToDirectDescendant',
}
