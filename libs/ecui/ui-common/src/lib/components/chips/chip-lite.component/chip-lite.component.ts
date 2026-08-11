import { Component, Input, ViewEncapsulation, ChangeDetectionStrategy } from '@angular/core';

/**
 * Light weight chip with only a label.
 */
@Component({
  selector: 'chip-lite',
  templateUrl: './chip-lite.component.html',
  styleUrls: ['./chip-lite.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  encapsulation: ViewEncapsulation.None,
})
export class ChipLiteComponent {
  @Input() label: string;
}
