export class ContentLifecycleTool {
  id: number;
  parentId: number;
  name: string;
  softDelete: boolean;
  discontinued: boolean;
  disabled: boolean;
  isSoftDeleteChanged: boolean;
  isDiscontinuedChanged: boolean;
  isDisabledChanged: boolean;
  changeStatus: boolean;
  isType: string;
  childItems?: ContentLifecycleTool[];
}
