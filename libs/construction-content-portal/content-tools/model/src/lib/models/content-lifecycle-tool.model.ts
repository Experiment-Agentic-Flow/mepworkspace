export class ContentLifecycleTool {
  id: number;
  parentId: number;
  name: string;
  softDelete: boolean;
  disconnected: boolean;
  disabled: boolean;
  changeStatus: boolean;
  isType: string;
  childItems?: ContentLifecycleTool[];
}
