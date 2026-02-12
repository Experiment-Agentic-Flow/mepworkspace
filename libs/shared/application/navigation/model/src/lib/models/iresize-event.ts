/** Resize event interface from angular2-draggable (not exported from public API) */
export interface IResizeEvent {
  host: HTMLElement;
  handle: HTMLElement;
  size: { width: number; height: number };
  position: { top: number; left: number };
  direction: { n: boolean; s: boolean; w: boolean; e: boolean };
}
