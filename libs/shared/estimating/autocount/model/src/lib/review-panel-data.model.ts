import { TemplateRef } from '@angular/core';
import { ResultsToDraw } from './results-to-draw.model';

export type AutocountReviewPanelData = {
  templateRef: TemplateRef<any>;
  onDrawAndClose: (results: ResultsToDraw) => void;
  onDrawAndContinue: (results: ResultsToDraw) => void;
};
