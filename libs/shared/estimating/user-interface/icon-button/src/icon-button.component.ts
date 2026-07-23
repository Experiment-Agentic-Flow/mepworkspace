import { ChangeDetectionStrategy, Component, computed, ElementRef, input, viewChild } from '@angular/core';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxTooltipModule } from 'devextreme-angular';
import { UpperCaseKeyboardShortcutPipe } from './upperCaseKeyboardShortcutPipe';

export type IconButtonComponentVariant = 'secondary-ghost' | 'alt-ghost';
export type IconButtonTooltipPosition = 'bottom' | 'left' | 'right' | 'top';

/**
 * https://www.figma.com/design/CNBBrVswWhMSSAG1SRZTC3/%E2%9D%96-Estimation-Component-Library?node-id=4615-31641&p=f&t=XSMubw02YI4ebFam-0
 */
@Component({
  selector: 'mep-icon-button',
  imports: [AngularSvgIconModule, DxTooltipModule, UpperCaseKeyboardShortcutPipe],
  host: {
    '[style.--size]': 'size() + "px"',
    '[style.--ticons-size]': 'ticonsSize() + "px"',
    '[style.--modus-icon-size]': 'modusIconSize() + "px"',
  },
  template: `
    <button
      #buttonElement
      [disabled]="isDisabled()"
      [class.selected]="selected()"
      [class.secondary-ghost]="variant() === 'secondary-ghost'"
      [class.alt-ghost]="variant() === 'alt-ghost'"
      [attr.data-test-id]="dataTestId()"
      [attr.data-product-id]="dataProductId()"
    >
      @if (icon(); as ico) {
        @if ('svgSrc' in ico) {
          <svg-icon [src]="ico.svgSrc" [svgStyle]="{ width: svgIconSize() + 'px', height: svgIconSize() + 'px' }" />
        } @else if ('ticons' in ico) {
          <i class="ticons" [class]="ico.ticons"></i>
        } @else if ('modusIcon' in ico) {
          <i class="modus-icons">{{ ico.modusIcon }}</i>
        }
      }
      @if (tooltip(); as _tooltip) {
        <dx-tooltip
          [target]="buttonElement"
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
  readonly variant = input<IconButtonComponentVariant>('secondary-ghost');
  readonly size = input<32 | 24>(32);
  readonly selected = input(false);
  readonly icon = input.required<{ svgSrc: string } | { ticons: string[] } | { modusIcon: string }>();
  readonly isDisabled = input(false);
  readonly dataTestId = input.required<string>();
  readonly dataProductId = input<string>();
  readonly tooltip = input<{ text: string; position?: IconButtonTooltipPosition; keybinding?: string }>();

  readonly buttonElRef = viewChild.required<ElementRef<HTMLButtonElement>>('buttonElement');
  readonly buttonEl = computed(() => this.buttonElRef().nativeElement);

  readonly svgIconSize = computed(() => {
    switch (this.size()) {
      case 32:
        return 24;
      case 24:
        return 18;
    }
  });
  readonly ticonsSize = computed(() => {
    switch (this.size()) {
      case 32:
        return 18;
      case 24:
        return 16;
    }
  });
  readonly modusIconSize = computed(() => {
    switch (this.size()) {
      case 32:
        return 24;
      case 24:
        return 18;
    }
  });
}
