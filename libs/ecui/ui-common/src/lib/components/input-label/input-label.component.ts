import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'input-label',
  templateUrl: './input-label.component.html',
  styleUrls: ['./input-label.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgClass],
})
export class InputLabelComponent {
  @Input() inputId: string;
  @Input() hasValue = false;
  @Input() label: string;
  @Input() isCssMedium = false;
  @Input() alwaysShowLabel = false;
  @Input() asterisk = false;

  get showMagicLabel(): boolean {
    return this.alwaysShowLabel || this.hasValue;
  }
}
