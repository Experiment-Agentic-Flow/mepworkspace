import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';

@Component({
  selector: 'mep-line-style-viewer',
  template: `
    @switch (pattern()) {
      @case (LinePatternType.Dashed) {
        <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 18 18">
          <path
            [attr.fill]="color()"
            d="M17.707.293a1 1 0 0 1 0 1.414l-1.524 1.524a1 1 0 1 1-1.414-1.414L16.293.293a1 1 0 0 1 1.414 0Zm-3.809 3.809a1 1 0 0 1 0 1.415L10.85 8.564A1 1 0 0 1 9.436 7.15l3.047-3.048a1 1 0 0 1 1.415 0ZM8.564 9.436a1 1 0 0 1 0 1.414l-3.047 3.048a1 1 0 0 1-1.415-1.415L7.15 9.436a1 1 0 0 1 1.414 0ZM3.23 14.77a1 1 0 0 1 0 1.413l-1.523 1.524a1 1 0 1 1-1.414-1.414l1.524-1.524a1 1 0 0 1 1.414 0Z"
          />
        </svg>
      }
      @case (LinePatternType.Dotted) {
        <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 18 18">
          <path
            [attr.fill]="color()"
            d="M17.66.34a1 1 0 0 1 0 1.42l-.06.05A1 1 0 0 1 16.2.4l.05-.06a1 1 0 0 1 1.42 0Zm-2.6 2.6a1 1 0 0 1 0 1.41l-.1.11a1 1 0 1 1-1.42-1.41l.1-.11a1 1 0 0 1 1.42 0Zm-2.65 2.65a1 1 0 0 1 0 1.41l-.1.11a1 1 0 1 1-1.42-1.41l.1-.11a1 1 0 0 1 1.42 0ZM9.76 8.24a1 1 0 0 1 0 1.41l-.1.11a1 1 0 1 1-1.42-1.41l.1-.11a1 1 0 0 1 1.42 0Zm-2.65 2.65a1 1 0 0 1 0 1.41l-.1.11A1 1 0 0 1 5.58 11l.1-.11a1 1 0 0 1 1.42 0Zm-2.65 2.65a1 1 0 0 1 0 1.41l-.1.11a1 1 0 0 1-1.42-1.41l.1-.11a1 1 0 0 1 1.42 0Zm-2.65 2.65a1 1 0 0 1 0 1.41l-.05.06a1 1 0 0 1-1.42-1.42l.06-.05a1 1 0 0 1 1.41 0Z"
          />
        </svg>
      }
      @case (LinePatternType.DashDot) {
        <svg [attr.width]="size()" [attr.height]="size()" viewBox="1 1 18 18">
          <path
            [attr.fill]="color()"
            d="M18.779 2.636a1 1 0 0 0-1.415-1.415l-2.5 2.5a2.753 2.753 0 0 0-.009.01l-.01.01a1 1 0 0 0 1.414 1.414l.108-.108.01-.01 2.144-2.143.009-.01.054-.054.01-.009.185-.185Zm-4.683 4.682a1 1 0 1 0-1.414-1.414l-.108.108a1 1 0 0 0 1.414 1.414l.108-.108ZM11.825 9.59l.007-.008.053-.053a1 1 0 0 0-1.414-1.414l-2.5 2.5a1 1 0 1 0 1.415 1.414l.053-.053.007-.008.108-.108.007-.007 2.149-2.148.007-.008.108-.108Zm-4.542 4.541a1 1 0 1 0-1.414-1.414l-.108.108a1 1 0 1 0 1.414 1.414l.108-.108Zm-2.386 2.387-2.148 2.148-.008.007-.054.054-.007.007-.044.045a1 1 0 0 1-1.415-1.414l2.5-2.5a1 1 0 0 1 1.415 1.414l-.116.116-.008.007-.108.108-.007.008Z"
          />
        </svg>
      }
      @default {
        <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 18 18">
          <path
            [attr.fill]="color()"
            d="M17.706.295a1 1 0 0 1 0 1.414L1.709 17.706A1 1 0 0 1 .294 16.29L16.291.295a1 1 0 0 1 1.415 0Z"
          />
        </svg>
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LineStyleViewerComponent {
  readonly color = input('black');
  readonly pattern = input(LinePatternType.Solid);
  readonly size = input(18);

  readonly LinePatternType = LinePatternType;
}
