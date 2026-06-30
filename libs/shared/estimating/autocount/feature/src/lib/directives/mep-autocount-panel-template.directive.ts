import { Directive, Input, TemplateRef } from '@angular/core';

/**
 * Structural directive for injecting named template slots into `mep-autocount-review-panel`.
 *
 * Usage:
 * ```html
 * <mep-autocount-review-panel ...>
 *   <ng-template mepAutocountReviewPanelTemplate="review">
 *     <!-- custom review panel content provided from outside the autocount domain -->
 *   </ng-template>
 * </mep-autocount-review-panel>
 * ```
 *
 * Supported slot names:
 *  - `"review"` — replaces the annotation-options card rendered inside the review panel.
 */
@Directive({
  selector: '[mepAutocountReviewPanelTemplate]',
  standalone: false,
})
export class MepAutocountPanelTemplateDirective {
  @Input('mepAutocountReviewPanelTemplate') templateName: string;

  constructor(public tRef: TemplateRef<any>) {}
}
