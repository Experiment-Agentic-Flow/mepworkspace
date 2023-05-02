export class ContentLifecycleTool {
  id: number;
  name: string;
  softDelete: boolean;
  disconnected: boolean;
  disabled: boolean;
  changeStatus: boolean;
  childItems?: ContentLifecycleTool[];
}