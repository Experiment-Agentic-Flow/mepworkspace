import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxTooltipModule } from 'devextreme-angular';
import { UpperCaseKeyboardShortcutPipe } from './upperCaseKeyboardShortcutPipe';

export type IconButtonComponentStyle = 'secondary-ghost' | 'alt-ghost';
export type IconButtonTooltipPosition = 'bottom' | 'left' | 'right' | 'top';

/**
 * https://www.figma.com/design/CNBBrVswWhMSSAG1SRZTC3/%E2%9D%96-Estimation-Component-Library?node-id=4615-31641&p=f&t=XSMubw02YI4ebFam-0
 */
@Component({
  selector: 'mep-icon-button',
  imports: [AngularSvgIconModule, DxTooltipModule, UpperCaseKeyboardShortcutPipe],
  template: `
    <button
      #buttonEl
      [disabled]="isDisabled()"
      [class.selected]="selected()"
      [class.secondary-ghost]="style() === 'secondary-ghost'"
      [class.alt-ghost]="style() === 'alt-ghost'"
      [attr.data-test-id]="dataTestId()"
      [attr.data-product-id]="dataProductId()"
    >
      <svg-icon [src]="icon().svgSrc" />
      @if (tooltip(); as _tooltip) {
        <dx-tooltip
          [target]="buttonEl"
          showEvent="dxhoverstart"
          hideEvent="dxhoverend"
          [position]="_tooltip.position || 'bottom'"
        >
          <div *dxTemplate="let data of 'content'">
            {{ _tooltip.text }}
            @if (_tooltip.keybinding) {
              &nbsp;
              <span class="keybinding">
                {{ _tooltip.keybinding | upperCaseKeyboardShortcut }}
              </span>
            }
          </div>
        </dx-tooltip>
      }
    </button>
  `,
  styleUrl: './icon-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconButtonComponent {
  readonly style = input<IconButtonComponentStyle>('secondary-ghost');
  readonly size = input<32>(32);
  readonly selected = input(false);
  readonly icon = input.required<{
    svgSrc: string;
  }>();
  readonly isDisabled = input(false);
  readonly dataTestId = input.required<string>();
  readonly dataProductId = input<string>();
  readonly tooltip = input<{ text: string; position?: IconButtonTooltipPosition; keybinding?: string }>();
}
