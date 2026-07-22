import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ModusSize } from '@trimble-oss/moduswebcomponents';
import { ModusWcInputLabel } from '@trimble-oss/moduswebcomponents-angular';

/**
 * Thin wrapper around `<modus-wc-input-label>` that exposes
 * a clean Angular API with typed inputs.
 *
 * Supports a default content slot for injecting icons or formatted text
 * alongside the label text.
 *
 * Usage:
 * ```html
 * <fabui-modus-wc-label labelText="First Name" forId="first-name" [required]="true" />
 *
 * <!-- With slotted content -->
 * <fabui-modus-wc-label labelText="Project" forId="project">
 *   <modus-wc-icon name="info" />
 * </fabui-modus-wc-label>
 * ```
 */
@Component({
  selector: 'fabui-modus-wc-label',
  standalone: true,
  imports: [ModusWcInputLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <modus-wc-input-label
      [customClass]="customClass()"
      [forId]="forId()"
      [labelText]="labelText()"
      [required]="required()"
      [size]="size()"
      [subLabelText]="subLabelText()"
      ><ng-content
    /></modus-wc-input-label>
  `,
  styleUrls: ['./fabui-modus-wc-label.component.scss'],
})
export class FabuiModusWcLabel {
  /** Additional CSS class for custom styling. */
  customClass = input<string | undefined>(undefined);
  /** The `for` attribute of the label, matching the `id` of the associated input. */
  forId = input<string | undefined>(undefined);
  /** The text to display within the label. */
  labelText = input<string | undefined>(undefined);
  /** Whether the label indicates a required field. */
  required = input(false);
  /** Size of the label. */
  size = input<ModusSize | undefined>(undefined);
  /** Secondary text rendered beneath the label. */
  subLabelText = input<string | undefined>(undefined);
}
