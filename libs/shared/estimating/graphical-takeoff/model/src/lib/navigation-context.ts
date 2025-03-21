import { TemplateRef } from '@angular/core';
import { LeftNavigationType } from './enums/left-navigation-type.enum';

export type LeftNavigationContext = {
  type: LeftNavigationType;
};

export type RightNavigationContext = {
  /** Unique identifier */
  id: string;

  /** User-friendly translated title of the right panel */
  title: string;

  templateRef: TemplateRef<any>;

  onClose: () => void;
};
