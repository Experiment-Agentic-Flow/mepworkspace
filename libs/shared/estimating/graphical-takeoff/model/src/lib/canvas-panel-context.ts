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

  onClose: () => void;
};
