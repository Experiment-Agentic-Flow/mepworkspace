export interface CanvasCommandRequest {
  command: string;
  commandArgs: any;
  message: string;
}

export enum CANVAS_INPUT {
  edit = 'edit',
  search = 'search',
  notSelectable = 'notSelectable',
}
