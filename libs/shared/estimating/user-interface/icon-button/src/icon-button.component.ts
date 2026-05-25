import { ChangeDetectionStrategy, Component, computed, ElementRef, input, viewChild } from '@angular/core';
import { AngularSvgIconModule } from 'angular-svg-icon';

export type IconButtonComponentStyle = 'secondary-ghost' | 'alt-ghost';

/**
 * https://www.figma.com/design/CNBBrVswWhMSSAG1SRZTC3/%E2%9D%96-Estimation-Component-Library?node-id=4615-31641&p=f&t=XSMubw02YI4ebFam-0
 */
@Component({
  selector: 'mep-icon-button',
  imports: [AngularSvgIconModule],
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

  readonly buttonElRef = viewChild.required<ElementRef<HTMLButtonElement>>('buttonEl');
  readonly buttonEl = computed(() => this.buttonElRef().nativeElement);
}
