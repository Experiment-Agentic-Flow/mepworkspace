import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IInputFeedbackLevel, ModusSize } from '@trimble-oss/moduswebcomponents';
import { ModusWcInputFeedback } from '@trimble-oss/moduswebcomponents-angular';

/**
 * Thin wrapper around `<modus-wc-input-feedback>` that exposes
 * a clean Angular API with typed inputs.
 *
 * Usage:
 * ```html
 * <fabui-modus-wc-feedback level="error" message="This field is required" />
 * <fabui-modus-wc-feedback level="success" message="Saved!" size="lg" />
 * ```
 */
@Component({
  selector: 'fabui-modus-wc-feedback',
  standalone: true,
  imports: [ModusWcInputFeedback],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <modus-wc-input-feedback
      [customClass]="customClass()"
      [icon]="icon()"
      [level]="level()"
      [message]="message()"
      [size]="size()"
    ></modus-wc-input-feedback>
  `,
  styleUrls: ['./fabui-modus-wc-feedback.component.scss'],
})
export class FabuiModusWcFeedback {
  /** Custom CSS class applied to the outer element. */
  customClass = input<string | undefined>(undefined);
  /** Override the pre-defined icon with a Modus icon name. */
  icon = input<string | undefined>(undefined);
  /** Controls which icon and color are rendered. Required. */
  level = input.required<IInputFeedbackLevel>();
  /** The feedback message text. */
  message = input<string | undefined>(undefined);
  /** Size of the feedback component. */
  size = input<ModusSize | undefined>(undefined);
}
