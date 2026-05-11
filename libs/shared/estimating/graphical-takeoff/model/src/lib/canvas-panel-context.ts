import { TemplateRef } from '@angular/core';
import { LeftCanvasPanelType } from './enums/canvas-panel-type.enum';

export type LeftCanvasPanelContext = {
  type: LeftCanvasPanelType;
};

export type RightCanvasPanelData = {
  /** Unique identifier */
  id: string;

  /** User-friendly translated title of the right panel */
  title: string;

  templateRef: TemplateRef<any>;

  /** Optional template reference for additional content in the right panel header. (for e.g. a button that needs to be added in and is not in the `templateRef`) */
  headerTemplateRef?: TemplateRef<any>;

  /** Optional template reference that completely replaces the default panel header (title + close button). */
  customHeaderTemplateRef?: TemplateRef<any>;

  onClose: () => void;
};
