import { TemplateRef, WritableSignal } from '@angular/core';
import { ResultsToDraw } from './results-to-draw.model';

export type AutocountReviewPanelData = {
  templateRef: TemplateRef<any>;
  useTakeoffDesignation: WritableSignal<boolean>;
  onDrawAndClose: (results: ResultsToDraw) => void;
  onDrawAndContinue: (results: ResultsToDraw) => void;
};
