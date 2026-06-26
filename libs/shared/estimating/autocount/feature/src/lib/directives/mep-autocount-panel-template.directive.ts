import { Directive, Input, TemplateRef } from '@angular/core';

/**
 * Structural directive for injecting named template slots into `mep-autocount-review-panel`.
 *
 * Usage:
 * ```html
 * <mep-autocount-review-panel ...>
 *   <ng-template mepAutocountPanelTemplate="designation">
 *     <!-- custom designation content provided from outside the autocount domain -->
 *   </ng-template>
 * </mep-autocount-review-panel>
 * ```
 *
 * Supported slot names:
 *  - `"designation"` — replaces the annotation-options designation card rendered when
 *    `designationLinkAutocount() && isLinkedItem()` is true.
 */
@Directive({
  selector: '[mepAutocountPanelTemplate]',
  standalone: false,
})
export class MepAutocountPanelTemplateDirective {
  @Input('mepAutocountPanelTemplate') templateName: string;

  constructor(public tRef: TemplateRef<any>) {}
}
